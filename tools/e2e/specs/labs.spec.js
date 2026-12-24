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
  await p.act('lbsec', 'all');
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

// Layout after Діла (11.12, steps 1–2): chips «Дослідження / Всі показники / В нормі / Не в нормі (N) / Без норми»,
// markers grouped by «date · lab» of their latest result, a study opens as its sheet, «Назад» goes back one step.
test('labs: chips, date · lab groups, the study sheet and Back one step', async ({ phone }) => {
  const p = await phone({});
  await p.open();
  await importLabs(p);
  const chips = (await p.acts('#view [data-a=lbsec]')).map(x => x.x);
  expect(chips).toEqual(['st', 'all', 'ok', 'bad', 'nr']);
  // default = studies, newest first, each opens its sheet
  const studies = await p.acts('#view [data-a=lbbl]');
  expect(studies.length, 'two studies').toBe(2);
  expect(await p.locator('#view .lbc').count(), 'no marker cards on the studies chip').toBe(0);
  await p.act('lbsec', 'all');
  const nAll = await p.locator('#view .lbc').count();
  expect(nAll).toBeGreaterThan(0);
  expect(await p.locator('#view .lbgh').count(), 'date · lab groups').toBeGreaterThanOrEqual(1);
  await p.act('lbsec', 'ok'); const nOk = await p.locator('#view .lbc').count();
  await p.act('lbsec', 'bad'); const nBad = await p.locator('#view .lbc').count();
  await p.act('lbsec', 'nr'); const nNr = await p.locator('#view .lbc').count();
  expect(nOk + nBad + nNr, 'the three filters split all markers').toBe(nAll);
  const badChip = await p.txt('#view [data-a=lbsec][data-x=bad]');
  expect(badChip.replace(/\D/g, '')).toBe(nBad ? String(nBad) : '');
  // the sheet: every row of the study, value as printed, range, status
  await p.act('lbsec', 'st');
  await p.act('lbbl', studies[0].x);
  const b = await p.txt('#sheetBody');
  expect(b).not.toMatch(BAD); expect(b).toMatch(/норма/);
  const rows = await p.locator('#sheetBody .lbbr').count();
  expect(rows).toBeGreaterThan(0);
  // a row opens the marker; «Назад» returns to the sheet, not to the tab
  const r0 = (await p.acts('#sheetBody [data-a=lbm]'))[0];
  await p.act('lbm', r0.x);
  expect(await p.locator('#sheetBody .lbmt').count()).toBe(1);
  await p.act('lbback');
  expect(await p.locator('#sheetBody .lbbr').count(), 'back to the sheet').toBe(rows);
  await p.act('lbback');
  expect(await p.locator('#sheet').isHidden(), 'second Back closes').toBe(true);
  expect(p.errs).toEqual([]);
});

// QA 11.12: the same result in two studies of the same date (one point in LbM, the copy in p.dup) keeps its status in the sheet of BOTH studies
test('labs: a duplicate of another study keeps its status in the sheet', async ({ phone }) => {
  const S = [{ id: 'd1', d: '2024-02-03', it: [['Гемоглобін', 'hemoglobin', 151, 'г/л', 130, 170]] },
    { id: 'd2', d: '2024-02-03', lab: 'Synevo', it: [['Гемоглобін', 'hemoglobin', 151, 'г/л', 130, 170], ['АЛТ', 'alt', 62, 'Од/л', 0, 45]] }];
  const p = await phone({ ls: { 'cs:labs': JSON.stringify(S), 'cs:labr': '1' } });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x'); await p.waitForTimeout(1500);
  for (const id of ['d1', 'd2']) {
    await p.act('lbbl', id);
    expect(await p.locator('#sheetBody .lbbr .lbs.lbok').count(), id + ': hemoglobin «В нормі»').toBe(1);
    await p.act('close');
  }
  expect(p.errs).toEqual([]);
});

for (const lang of ['ru', 'en']) {
  test(`labs in ${lang}: imported results render without broken values`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await importLabs(p);
    expect(await p.txt('#view')).not.toMatch(BAD);
    for (const sec of ['st', 'all', 'ok', 'bad', 'nr']) { await p.act('lbsec', sec); expect(await p.txt('#view')).not.toMatch(BAD); }
    await p.act('lbsec', 'st');
    const st = (await p.acts('#view [data-a=lbbl]'))[0];
    await p.act('lbbl', st.x); expect(await p.txt('#sheetBody')).not.toMatch(BAD);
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
  await p.act('lbsec', 'all');
  const v = await p.txt('#lbbody');
  expect(v).toMatch(/ЛГ/); expect(v).toMatch(/P-LCR \(великі тромбоцити\)/);
  expect(v).not.toMatch(/Тромбоцити/); expect(v).not.toMatch(BAD);
  expect(p.errs).toEqual([]);
});

// One sheet = one study (bug 10.12, Esculab order of 6 pages sent as 4 tall screenshots → «Аналіз 1 з 4», date = the birth date):
// pages of the same order (server hash «o») get one date (the latest) and one lab; «Ескулаб» = «Esculab»; the sample material
// («цільна кров ЗАК», «сироватка крові») and the row number are cut from the name. Made-up values.
const zlib = require('zlib');
function png(w, h) { // plain white PNG, w×h
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 255)]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(Buffer.concat(Array(h).fill(row)))), ch('IEND', Buffer.alloc(0))]);
}
for (const withO of [true, false]) {
  test(`labs: screenshots of one order make one study${withO ? '' : ' (older server without «o»)'}`, async ({ phone }) => {
    const p = await phone({});
    let n = 0;
    // 4 screenshots × 2 tiles = 8 pages; withO: wrong dates on some pages like the real answers; without «o»: same date, two spellings of the lab
    const pages = withO
      ? [['2026-12-10', 'Ескулаб'], ['2023-03-14', 'Ескулаб'], ['', ''], ['2026-06-01', 'Esculab'], ['2026-12-10', 'Esculab'], ['', 'Ескулаб'], ['2024-05-21', 'Ескулаб'], ['2026-12-10', '']]
      : [['2026-12-10', 'Ескулаб'], ['2026-12-10', 'Esculab'], ['', ''], ['2026-12-10', 'ЕСКУЛАБ'], ['2026-12-10', 'Esculab'], ['', 'Ескулаб'], ['2026-12-10', 'Ескулаб'], ['2026-12-10', '']];
    await p.route('**/api/labs/read', r => {
      const [d, lab] = pages[n % 8], i = n++;
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://million-tracker.github.io' },
        body: JSON.stringify({ ok: true, d, lab, ...(withO && i !== 2 ? { o: 'p5d32g' } : {}), items: [
          { n: (i % 3 === 0 ? (i + 1) + '. ' : '') + 'Показник ' + i + (i % 2 ? ' сироватка крові' : 'цільна кров ЗАК'), k: 'test_' + i, v: 10 + i, u: '%', lo: 1, hi: 99 },
          { n: 'Ще показник ' + i, k: 'more_' + i, v: 20 + i, u: 'г/л', lo: 1, hi: 99 },
          // a tile cut inside a long reference list: group lines came back as markers (bug 10.12, 55 instead of 33)
          ...(i === 3 ? ['Вагітні жінки II триместр', 'Дорослі жінки', 'Чоловіки', 'Діти (Ч) 14-15 років'].map((n, j) => ({ n, k: '', v: 13 + j, u: '', lo: 1, hi: 25 })) : [])] }) });
    });
    await p.open();
    await p.act('tab', 'lab'); await p.act('help', 'x'); await p.act('lbadd');
    await p.locator('#lbf').setInputFiles([1, 2, 3, 4].map(i => ({ name: 'IMG_609' + i + '.png', mimeType: 'image/png', buffer: png(400, 865) })));
    await p.waitForFunction(() => document.querySelector('#sheetBody #lbd'), null, { timeout: 15000 });
    expect(n, '8 tiles read').toBe(8);
    expect(await p.locator('#sheetBody [data-a=lbsaveall]').count(), 'one study, not «1 of 4»').toBe(0);
    expect(await p.locator('#lbd').inputValue()).toBe('2026-12-10');
    const names = await p.locator('#sheetBody [data-lbf="0"]').evaluateAll(a => a.map(x => x.value));
    expect(names.length, 'all 16 rows in the one study').toBe(16);
    expect(names.join('|')).not.toMatch(/кров|^\d\.|\|\d\./);
    await p.act('lbsave'); await p.waitForTimeout(500); await p.act('close');
    expect(await p.evaluate(() => JSON.parse(localStorage.getItem('cs:labs') || localStorage.getItem('tb_labs') || '[]').length)).toBe(1);
    expect(p.errs).toEqual([]);
  });
}

// A sheet without a range takes it only from an earlier sheet of the SAME lab (owner 10.12: «каждый бланк имеет свою норму, каждая лаборатория сохраняется отдельно»).
test('labs: a missing range is taken only from the same lab', async ({ phone }) => {
  const p = await phone({});
  let lab = 'Esculab';
  await p.route('**/api/labs/read', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://million-tracker.github.io' },
    body: JSON.stringify({ ok: true, d: '2026-12-01', lab, items: [{ n: 'Гемоглобін', k: 'hemoglobin', v: 160, u: 'г/л', lo: null, hi: null }] }) }));
  await p.open();
  await importLabs(p); // Synevo studies with hemoglobin 130–170
  const up = async () => { await p.act('lbadd'); await p.locator('#lbf').setInputFiles([{ name: 'a.png', mimeType: 'image/png', buffer: png(400, 500) }]);
    await p.waitForFunction(() => document.querySelector('#sheetBody #lbd'), null, { timeout: 15000 });
    const v = await p.locator('#sheetBody .lbr input').evaluateAll(a => a.map(x => x.value)); await p.act('close'); return v; };
  expect((await up()).join('|'), 'another lab: no range borrowed').not.toMatch(/\|130\|170/);
  lab = 'Синево';
  expect((await up()).join('|'), 'same lab (Synevo = Синево): range from its earlier sheet').toMatch(/\|130\|170/);
  expect(p.errs).toEqual([]);
});

// Bug 10.12 (owner: dozens of sheets over several years, «only one result left»): the AI returned a number printed on every Esculab sheet as the order
// number, so every page took the latest date and the group kept one row per marker. Sheets of different days stay apart now.
test('labs: sheets of different days with one repeated «order number» stay separate', async ({ phone }) => {
  const p = await phone({});
  const D = ['2024-01-15', '2024-06-03', '2025-02-20', '2025-09-11', '2026-03-02', '2026-05-12'];
  let n = 0;
  await p.route('**/api/labs/read', r => { const i = n++, d = D[i % 6];
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://million-tracker.github.io' },
      body: JSON.stringify({ ok: true, d, lab: i % 2 ? 'Esculab' : 'Ескулаб', o: 'same01', items: [
        { n: 'Аспартатамінотрансфераза (АСТ, AST)', k: 'ast', v: 30 + i, u: 'Од/л', lo: null, hi: 40 },
        { n: 'Аланінамінотрансфераза (АЛТ, ALT)', k: 'alt', v: 20 + i, u: 'Од/л', lo: null, hi: 41 }] }) }); });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x'); await p.act('lbadd');
  await p.locator('#lbf').setInputFiles(Array.from({ length: 12 }, (_, i) => ({ name: 'IMG_' + i + '.png', mimeType: 'image/png', buffer: png(400, 500) })));
  await p.waitForFunction(() => document.querySelector('#sheetBody #lbd'), null, { timeout: 30000 });
  expect(n).toBe(12);
  expect(await p.locator('#sheetBody [data-a=lbsaveall]').count(), 'a review per date').toBe(1);
  await p.act('lbsaveall'); await p.waitForTimeout(800); await p.act('close');
  const L = await p.store('labs');
  expect(L.map(x => x.d).sort(), 'one study per day').toEqual(D);
  expect(L.reduce((k, x) => k + x.it.length, 0), 'both pages of every day, every value kept').toBe(24);
  const ast = (await p.acts('#view [data-a=lbm]')).find(x => /АСТ/.test(x.t));
  await p.act('lbm', ast.x);
  expect(await p.locator('#sheetBody [data-a=lbdel]').count(), 'AST: 12 results, not 1').toBe(12);
  expect(p.errs).toEqual([]);
});

// Bug 10.12: a save made before the stored studies were read (slow or failed cloud read) overwrote them all.
test('labs: a save before the cloud answered keeps the stored studies', async ({ phone }) => {
  const old = [{ id: 'lbold1', d: '2023-04-01', lab: 'Synevo', it: [['Феритин', 'ferritin', 30, 'нг/мл', 20, 200]] },
    { id: 'lbold2', d: '2024-04-01', lab: 'Synevo', it: [['Феритин', 'ferritin', 45, 'нг/мл', 20, 200]] }];
  const p = await phone({ ls: { 'cs:labs': JSON.stringify(old), 'cs:labr': '1' } });
  await p.addInitScript(() => { window.__lf = 1; const W = () => window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.CloudStorage;
    const t = setInterval(() => { const C = W(); if (!C || C.__p) return; C.__p = 1; const g = C.getItems.bind(C); C.getItems = (ks, cb) => ks.includes('labs') && window.__lf ? cb('fail', null) : g(ks, cb); clearInterval(t); }, 1); });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x');
  await p.waitForTimeout(7000); // the read gives up (4 tries) → the tab is empty, nothing loaded
  await p.evaluate(() => { window.__lf = 0; });
  await p.act('lbadd');
  await p.locator('#lbf').setInputFiles(FILE); await p.waitForTimeout(1200);
  await p.act('lbsaveall'); await p.waitForTimeout(2500); await p.act('close');
  const L = await p.store('labs');
  expect(L.map(x => x.id), 'old studies kept').toEqual(expect.arrayContaining(['lbold1', 'lbold2']));
  expect(L.length, 'old + imported').toBeGreaterThan(2);
  expect(p.errs).toEqual([]);
});

// A cloud value that cannot be read as JSON (a lost part) is not replaced by an empty list: the local copy / the readable studies are used.
test('labs: a broken cloud value falls back to the local copy', async ({ phone }) => {
  const old = [{ id: 'lbold1', d: '2023-04-01', lab: 'Synevo', it: [['Феритин', 'ferritin', 30, 'нг/мл', 20, 200]] },
    { id: 'lbold2', d: '2024-04-01', lab: 'Synevo', it: [['Феритин', 'ferritin', 45, 'нг/мл', 20, 200]] }];
  const s = JSON.stringify(old);
  const p = await phone({ ls: { 'cs:labs': s.slice(0, s.length - 30), tb_bk_labs: s, 'cs:labr': '1' } });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x'); await p.waitForTimeout(2500);
  await p.act('lbm', 'ferritin');
  expect(await p.locator('#sheetBody [data-a=lbdel]').count(), 'both results back').toBe(2);
  expect((await p.store('labs')).length, 'repaired in the cloud').toBe(2);
  expect(p.errs).toEqual([]);
});

// Owner 10.12: the section restarts from zero — once per account every stored study (own and coach-added client studies) is cleared, a copy stays on the phone.
test('labs: one-time restart clears old studies once and keeps a copy on the phone', async ({ phone }) => {
  const old = [{ id: 'lbold1', d: '2023-04-01', lab: 'Synevo', it: [['Феритин', 'ferritin', 30, 'нг/мл', 20, 200]] }];
  const p = await phone({ ls: { 'cs:labs': JSON.stringify(old), 'cs:clab': JSON.stringify({ 'оля': old }) } });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x'); await p.waitForTimeout(1500);
  expect(await p.store('labs'), 'cleared').toEqual([]);
  expect(await p.store('clab')).toEqual({});
  expect(await p.store('labr')).toBe(1);
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem('tb_labs_old'))[0].id), 'copy on the phone').toBe('lbold1');
  // new studies after the restart stay: the restart happens only once
  await p.act('lbadd'); await p.locator('#lbf').setInputFiles(FILE); await p.waitForTimeout(1200);
  await p.act('lbsaveall'); await p.waitForTimeout(800); await p.act('close');
  await p.reload(); await p.waitForTimeout(1500);
  await p.act('tab', 'lab'); await p.waitForTimeout(1500);
  expect((await p.store('labs')).length, 'imported studies kept after a restart of the app').toBe(2);
  expect(p.errs).toEqual([]);
});

// QA 10.12 on the restart: cloud reads of «labs» / «clab» delayed by 4 s, the user saves in the meantime
const slowCloud = (p, key) => p.addInitScript(k => { const t = setInterval(() => { const C = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.CloudStorage; if (!C || C.__s) return; C.__s = 1;
  const g = C.getItems.bind(C); C.getItems = (ks, cb) => ks.includes(k) ? setTimeout(() => g(ks, cb), 4000) : g(ks, cb); clearInterval(t); }, 1); }, key);
const OLD = [{ id: 'lbold1', d: '2023-04-01', lab: 'Synevo', it: [['Феритин', 'ferritin', 30, 'нг/мл', 20, 200]] }];

test('labs: studies added during a slow cloud read are kept with the stored ones', async ({ phone }) => {
  const p = await phone({ ls: { 'cs:labs': JSON.stringify(OLD), 'cs:labr': '1' } });
  await slowCloud(p, 'labs');
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x');
  await p.act('lbadd'); await p.locator('#lbf').setInputFiles(FILE); await p.waitForTimeout(800);
  await p.act('lbsaveall'); await p.waitForTimeout(6000); await p.act('close');
  const L = await p.store('labs');
  expect(L.map(x => x.id)).toContain('lbold1');
  expect(L.length, 'old + 2 imported').toBe(3);
  expect(p.errs).toEqual([]);
});

test('labs: a demo user keeps studies added after «clear demo» (the restart never runs on them)', async ({ phone }) => {
  const p = await phone({ ls: { 'cs:cfg': '{"demo":true}' } });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x'); await p.waitForTimeout(1000);
  await p.act('cleardemo'); await p.waitForTimeout(800);
  await p.act('tab', 'lab');
  await p.act('lbadd'); await p.locator('#lbf').setInputFiles(FILE); await p.waitForTimeout(1200);
  await p.act('lbsaveall'); await p.waitForTimeout(800); await p.act('close');
  await p.reload(); await p.waitForTimeout(1500); await p.act('tab', 'lab'); await p.waitForTimeout(1500);
  expect((await p.store('labs')).length, 'still 2 after a restart of the app').toBe(2);
  expect(p.errs).toEqual([]);
});

test('labs: a coach saving for one client during a slow read keeps other clients', async ({ phone }) => {
  const p = await phone({ coach: true, ls: { 'cs:labr': '1', 'cs:clab': JSON.stringify({ 'інший': OLD }) } });
  await slowCloud(p, 'clab');
  await p.open();
  await p.act('cllab', 'Тест');
  await p.act('lbadd'); await p.locator('#lbf').setInputFiles(FILE); await p.waitForTimeout(800);
  await p.act('lbsaveall'); await p.waitForTimeout(6000); await p.act('close');
  // 24.12: the cloud is looked at before the write too (merge.js), 4 s more on this slow one; meanwhile the new study waits on the phone
  await expect.poll(async () => Object.keys(await p.store('clab')).length, { timeout: 15000 }).toBe(2);
  const C = await p.store('clab');
  expect(Object.keys(C).length).toBe(2); expect(Object.keys(C)).toEqual(expect.arrayContaining(['інший', 'тест']));
  expect(C['тест'].length).toBe(2);
  expect(p.errs).toEqual([]);
});

// Simulator 10.12 (owner's PDF of 11.11 + 4 screenshots of 10.12 in one upload): if the AI gives both sheets the same «order number», the small sheet of another day
// stays apart when a marker repeats with another value (ALT 74.3 vs 84.5); a row read twice on overlapping tiles keeps the range from the tile that shows it
test('labs: a sheet of another day with the same order number and a clashing marker stays apart; overlapping tiles keep the range', async ({ phone }) => {
  const p = await phone({});
  const P = [
    { d: '2026-11-11', items: [{ n: 'АЛТ', k: 'alt', v: 74.3, u: 'Од/л', lo: null, hi: 50 }, { n: 'Холестерин загальний', k: 'cholesterol_total', v: 2.5, u: 'ммоль/л', lo: null, hi: 5.2 }] },
    { d: '2026-12-10', items: [{ n: 'АЛТ', k: 'alt', v: 84.5, u: 'Од/л', lo: null, hi: 50 }, { n: 'Нейтрофіли (на 100 лейкоцитів)', k: 'neutrophils_pct', v: 52.6, u: '%', lo: null, hi: null }] },
    { d: '2026-12-10', items: [{ n: 'Нейтрофіли (на 100 лейкоцитів)', k: 'neutrophils_pct', v: 52.6, u: '%', lo: 47, hi: 72 }] },
    { d: '2026-12-10', items: [{ n: 'Сечовина', k: 'urea', v: 5.91, u: 'ммоль/л', lo: 2.76, hi: 8.07 }] }];
  let n = 0;
  await p.route('**/api/labs/read', r => { const x = P[n++ % 4];
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://million-tracker.github.io' }, body: JSON.stringify({ ok: true, d: x.d, lab: 'Esculab', o: 'f1101', items: x.items }) }); });
  await p.open();
  await p.act('tab', 'lab'); await p.act('help', 'x'); await p.act('lbadd');
  await p.locator('#lbf').setInputFiles([0, 1, 2, 3].map(i => ({ name: 'p' + i + '.png', mimeType: 'image/png', buffer: png(400, 500) })));
  await p.waitForFunction(() => document.querySelector('#sheetBody #lbd'), null, { timeout: 15000 });
  await p.act('lbsaveall'); await p.waitForTimeout(800); await p.act('close');
  const L = await p.store('labs');
  expect(L.map(x => x.d).sort()).toEqual(['2026-11-11', '2026-12-10']);
  const dec = L.find(x => x.d === '2026-12-10').it;
  expect(dec.length).toBe(3);
  expect(dec.find(r => r[1] === 'neutrophils_pct').slice(4, 6)).toEqual([47, 72]);
  expect(p.errs).toEqual([]);
});
