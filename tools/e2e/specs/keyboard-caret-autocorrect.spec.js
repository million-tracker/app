// Million keyboard (owner 11.12): caret of a multi-line field, trackpad on the space bar, own tap placement (no iOS menu),
// QuickType strip with autocorrect from the dictionaries kbd/<lang>.txt.
const { test, expect } = require('../fixtures');
const H = require('../helpers');
const TA = '#sheetBody textarea[data-pc="ex"][data-pi="0"]';
const LONG = 'Не піднімай плечики, трмай їх подалі від вушок, наче ховаємо лопатки в кишені що ззаду, а потім тягни ручку до животика ліктями.\nНаприкінці трішки затримайся і відчуй напрженя снизу лопаок\n\nНіжки вдвічі ширше за плечі, вниз.стопи тримай ✅ 💪🏽';

async function editor(p) {
  await p.open(); await p.act('pnew'); await H.W(p, 500); await p.act('pemode', 'man');
  await H.addEx(p, { uk: 'Жим ногами', ru: 'Жим ногами', en: 'Leg press' });
  const t = p.locator(TA); await t.scrollIntoViewIfNeeded(); await t.tap(); await H.W(p, 500);
  return t;
}
const setVal = (p, v, at) => p.evaluate(([s, v, at]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); const q = at == null ? v.length : at; e.setSelectionRange(q, q); }, [TA, v, at]);
const sel = p => p.evaluate(s => document.querySelector(s).selectionStart, TA);
const val = p => p.evaluate(s => document.querySelector(s).value, TA);
const frame = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
// offset under the drawn caret (#mkcar), by the browser's own hit test of the textarea
const underCaret = p => p.evaluate(() => { const c = document.getElementById('mkcar'); if (!c || !c.classList.contains('on')) return -2; const m = (c.style.transform.match(/-?[\d.]+/g) || []).map(Number); const x = document.caretPositionFromPoint(m[0] + 0.5, m[1] + parseFloat(c.style.height) / 2); return x ? x.offset : -1; });
const key = async (p, c) => { await p.locator(`#mkp [data-k="${c === ' ' ? 'sp' : 'c:' + c}"]`).tap(); await H.W(p, 30); };
const type = async (p, s) => { for (const c of s) await key(p, c); await H.W(p, 150); };
const sug = p => p.evaluate(() => [...document.querySelectorAll('#mkp .ksug .ksg')].map(b => (b.classList.contains('ksgh') ? '*' : '') + b.textContent));

test('caret of a multi-line comment sits where the text goes, on every line, wrap and scroll', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  await editor(p);
  await setVal(p, LONG); await H.W(p, 200);
  // no label and no «N / M» counter in the bar any more (owner 11.12)
  expect(await p.locator('#mkp .klbl').count()).toBe(0);
  expect(await p.locator('#mkp .kbar').innerText()).not.toMatch(/\d+\s*\/\s*\d+/);
  // native iOS helpers are off on fields of the Million keyboard
  expect(await p.evaluate(s => { const e = document.querySelector(s); return [e.getAttribute('spellcheck'), e.getAttribute('autocorrect'), e.getAttribute('autocomplete')]; }, TA)).toEqual(['false', 'off', 'off']);
  const check = async () => {
    const bad = [];
    const ends = new Set([0, ...[...new Intl.Segmenter().segment(LONG)].map(x => x.index + x.segment.length)]); // caret only between graphemes
    for (let i = 0; i <= LONG.length; i++) {
      if (!ends.has(i)) continue;
      await p.evaluate(([s, q]) => document.querySelector(s).setSelectionRange(q, q), [TA, i]);
      await frame(p);
      const at = await underCaret(p);
      if (at !== i && at !== -2) bad.push(i + '→' + at);
    }
    return bad;
  };
  expect(await check()).toEqual([]);
  // a field that scrolls inside: the caret follows scrollTop
  await p.evaluate(s => { const e = document.querySelector(s); e.style.maxHeight = '70px'; e.style.height = '70px'; e.style.overflowY = 'auto'; }, TA);
  await H.W(p, 100);
  const bad = [];
  for (const i of [5, 60, 120, 150, 170, 200]) {
    await p.evaluate(([s, q]) => { const e = document.querySelector(s); e.setSelectionRange(q, q); e.scrollTop = 0; e.scrollTop = Math.max(0, e.scrollHeight * q / e.value.length - 30); }, [TA, i]);
    await frame(p);
    const at = await underCaret(p);
    if (at !== i && at !== -2) bad.push(i + '→' + at);
  }
  expect(bad).toEqual([]);
  expect(p.errs).toEqual([]);
});

test('tap inside the focused field puts the caret there (no system menu)', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  const t = await editor(p);
  await setVal(p, LONG); await H.W(p, 200);
  await p.evaluate(() => document.addEventListener('touchend', e => { window.__tp = e.defaultPrevented; }));
  for (const i of [3, 70, 140]) {
    await p.evaluate(([s, q]) => document.querySelector(s).setSelectionRange(q, q), [TA, i]);
    await frame(p);
    const c = await p.evaluate(() => { const c = document.getElementById('mkcar'); const m = (c.style.transform.match(/-?[\d.]+/g) || []).map(Number); return { x: m[0] + 1, y: m[1] + parseFloat(c.style.height) / 2 }; });
    await p.evaluate(([s]) => document.querySelector(s).setSelectionRange(0, 0), [TA]);
    await p.touchscreen.tap(c.x, c.y); await H.W(p, 200);
    expect(await sel(p)).toBe(i);
    expect(await p.evaluate(() => window.__tp)).toBe(true); // placed by the app, the system tap (menu) is cancelled
  }
  expect(p.errs).toEqual([]);
});

test('trackpad: hold space and slide — the caret moves over lines in 2D and stays where released', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  await editor(p);
  await setVal(p, LONG); await H.W(p, 300);
  const cdp = await p.context().newCDPSession(p);
  const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const sp = await p.locator('#mkp [data-k=sp]').boundingBox();
  const x0 = sp.x + sp.width / 2, y0 = sp.y + sp.height / 2;
  const line = () => p.evaluate(() => { const c = document.getElementById('mkcar'); return Math.round(+(c.style.transform.match(/-?[\d.]+/g) || [])[1]); });
  const y1 = await line();
  await T('touchStart', x0, y0); await H.W(p, 500);
  expect(await p.locator('#mkp.ktrack').count()).toBe(1);
  const seen = [];
  for (const [dx, dy] of [[-30, -10], [-60, -30], [-100, -50], [-130, -70]]) { await T('touchMove', x0 + dx, y0 + dy); await H.W(p, 60); seen.push(await sel(p)); }
  // moved backwards, through several lines
  for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeLessThan(seen[i - 1]);
  expect(await line()).toBeLessThan(y1 - 40);
  const at = seen[seen.length - 1];
  await T('touchEnd'); await H.W(p, 500);
  expect(await sel(p)).toBe(at);
  expect(await p.locator('#mkp.ktrack').count()).toBe(0);
  expect(await val(p)).toBe(LONG); // nothing typed: no space
  // and forward again (down-right) from where it stopped
  await T('touchStart', x0, y0); await H.W(p, 500);
  await T('touchMove', x0 + 40, y0 + 30); await H.W(p, 80);
  await T('touchEnd'); await H.W(p, 400);
  expect(await sel(p)).toBeGreaterThan(at);
  expect(await underCaret(p)).toBe(await sel(p));
  expect(p.errs).toEqual([]);
});

test('autocorrect like iOS QuickType (uk): space applies, ⌫ gives the word back, tap inserts, names and numbers stay', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  await editor(p);
  await setVal(p, ''); await H.W(p, 200);
  await type(p, 'трмай');
  expect(await sug(p)).toEqual(['«Трмай»', '*Тримай']);
  await key(p, ' ');
  expect(await val(p)).toBe('Тримай ');
  await type(p, 'лопаок');
  expect((await sug(p))[1]).toBe('*лопаток');
  await key(p, ' ');
  expect(await val(p)).toBe('Тримай лопаток ');
  await p.locator('#mkp [data-k=bs]').first().tap(); await H.W(p, 150);
  // like iOS (owner 12.12): the typed word comes back WITH the space, caret after it
  expect(await val(p)).toBe('Тримай лопаок ');
  expect(await sel(p)).toBe('Тримай лопаок '.length);
  expect(await underCaret(p)).toBe('Тримай лопаок '.length);
  await p.screenshot({ path: '/tmp/kbsp/uk-space.png' }).catch(() => {});
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem('tb_kbw')))).toContain('лопаок');
  await p.locator('#mkp [data-k=bs]').first().tap(); await H.W(p, 150); // the next ⌫ is a plain ⌫
  expect(await val(p)).toBe('Тримай лопаок');
  await key(p, ' '); // the kept word is learned: not corrected again
  expect(await val(p)).toBe('Тримай лопаок ');
  await type(p, 'напрженя');
  await p.locator('#mkp [data-k=sym1]').tap(); await key(p, ',');
  expect(await val(p)).toBe('Тримай лопаок напруження,');
  await p.locator('#mkp [data-k=abc]').tap(); await H.W(p, 100);
  await key(p, ' ');
  await type(p, 'трен');
  const s = await sug(p);
  expect(s.length).toBeGreaterThan(0); // up to 3; a cut word is dropped rather than shown as «трену…»
  expect(s.every(x => x.replace('*', '').startsWith('трен') && x.length > 4)).toBe(true);
  expect(await p.evaluate(() => [...document.querySelectorAll('#mkp .ksug .ksg')].every(b => b.scrollWidth <= b.clientWidth + 1))).toBe(true);
  expect(s).toContain('тренування');
  await p.locator('#mkp .ksug .ksg', { hasText: 'тренування' }).tap(); await H.W(p, 150);
  expect(await val(p)).toBe('Тримай лопаок напруження, тренування ');
  // catalog name, numbers, capitals inside the word: never corrected
  await type(p, 'сіссі пайк '); // words of exercise names in the catalog
  await setVal(p, (await val(p)) + '10кгг'); await H.W(p, 150); await key(p, ' ');
  await setVal(p, (await val(p)) + 'ТрМай'); await H.W(p, 150); await key(p, ' ');
  expect(await val(p)).toBe('Тримай лопаок напруження, тренування сіссі пайк 10кгг ТрМай ');
  expect(p.errs).toEqual([]);
});

for (const [lang, w, fix] of [['ru', 'превет', 'привет'], ['en', 'teh', 'the']]) {
  test(`autocorrect (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await editor(p);
    await setVal(p, ''); await H.W(p, 200);
    await type(p, w);
    const s = await sug(p);
    expect(s[1]).toBe('*' + fix[0].toUpperCase() + fix.slice(1));
    await key(p, ' ');
    expect(await val(p)).toBe(fix[0].toUpperCase() + fix.slice(1) + ' ');
    expect(p.errs).toEqual([]);
  });
}

test('⌫ after autocorrect keeps the separator (space or . , ! ? ; :) — multi-line, middle of text, one-line field', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  await editor(p);
  // punctuation that applied the correction stays
  for (const c of ['.', ',', '!', '?', ';', ':']) {
    await setVal(p, 'Рядок один\n'); await H.W(p, 150);
    await type(p, 'трмай');
    await p.locator('#mkp [data-k=sym1]').tap(); await key(p, c);
    expect(await val(p)).toBe('Рядок один\nТримай' + c);
    await p.locator('#mkp [data-k=bs]').first().tap(); await H.W(p, 150);
    expect(await val(p)).toBe('Рядок один\nТрмай' + c);
    expect(await sel(p)).toBe(('Рядок один\nТрмай' + c).length);
    expect(await underCaret(p)).toBe(await sel(p));
    await p.locator('#mkp [data-k=abc]').tap(); await H.W(p, 80);
    await p.evaluate(() => localStorage.removeItem('tb_kbw'));
  }
  // in the middle of the text (text after the caret, existing space is reused)
  const tail = ' далі\nдругий рядок';
  await setVal(p, 'Почати' + tail, 6); await H.W(p, 150);
  await key(p, ' ');
  await type(p, 'трмай');
  await key(p, ' ');
  expect(await val(p)).toBe('Почати тримай' + tail); // the space after the caret is reused, the caret jumps over it
  expect(await sel(p)).toBe('Почати тримай '.length);
  await p.locator('#mkp [data-k=bs]').first().tap(); await H.W(p, 150);
  expect(await val(p)).toBe('Почати трмай' + tail);
  expect(await sel(p)).toBe('Почати трмай '.length);
  expect(await underCaret(p)).toBe('Почати трмай '.length);
  await p.screenshot({ path: '/tmp/kbsp/uk-multiline.png' }).catch(() => {});
  expect(p.errs).toEqual([]);
});

test('⌫ after autocorrect in a one-line field keeps the space', async ({ phone }) => {
  const p = await phone({ lang: 'uk' });
  await p.open(); await p.act('pnew'); await H.W(p, 500);
  const f = p.locator('#sheetBody #pname');
  await f.tap(); await H.W(p, 400);
  await p.evaluate(() => { const e = document.querySelector('#sheetBody #pname'); e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await type(p, 'трмай');
  await key(p, ' ');
  const v = () => p.evaluate(() => { const e = document.querySelector('#sheetBody #pname'); return [e.value, e.selectionStart]; });
  expect(await v()).toEqual(['Тримай ', 7]);
  await p.locator('#mkp [data-k=bs]').first().tap(); await H.W(p, 150);
  expect(await v()).toEqual(['Трмай ', 6]);
  await p.screenshot({ path: '/tmp/kbsp/uk-oneline.png' }).catch(() => {});
  expect(p.errs).toEqual([]);
});
