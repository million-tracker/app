// Emoji panel of the Million keyboard like the iPhone one (owner 11.12): categories in iOS order, horizontal scroll,
// category bar (jump + highlight), recent emoji, skin tone on long press, ⌫ deletes a whole emoji sequence.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

const LEG = { uk: 'Жим ногами', ru: 'Жим ногами', en: 'Leg press' };
const TA = '#sheetBody textarea[data-pc="ex"][data-pi="0"]';
const LBL = { uk: ['Часто використовувані', 'Активність', 'Смайлики та люди'], ru: ['Часто используемые', 'Активность', 'Смайлики и люди'], en: ['Frequently Used', 'Activity', 'Smileys & People'] };
const SHOT = process.env.SHOT; // folder for screenshots (uk only)
const val = p => p.locator(TA).inputValue();
const key = (p, k) => p.locator(`#mkp [data-k="${k}"]`).first();
const st = p => p.evaluate(() => { const sc = document.querySelector('#mkp .kesc'); return { sl: sc && Math.round(sc.scrollLeft), lbl: (document.querySelector('#mkp .kelb') || {}).textContent, on: [...document.querySelectorAll('#mkp .kecat [data-k^="ecat:"]')].findIndex(b => b.classList.contains('kon')), h: document.getElementById('mkp').offsetHeight }; });

async function editor(p) {
  await p.open();
  await p.act('pnew'); await H.W(p, 500);
  await p.act('pemode', 'man');
  await H.addEx(p, LEG);
  const t = p.locator(TA); await t.scrollIntoViewIfNeeded(); await t.tap(); await H.W(p, 300);
  await expect(p.locator('#mkp.on')).toHaveCount(1);
}

for (const lang of ['uk', 'ru', 'en']) {
  test(`emoji panel like iOS (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await editor(p);
    const h0 = (await st(p)).h;
    await key(p, 'emoji').tap(); await H.W(p, 200);
    let s = await st(p);
    // same height as the letters, 9 categories, starts with the frequent list (fitness set while nothing was used)
    expect(Math.abs(s.h - h0)).toBeLessThanOrEqual(1);
    expect(await p.locator('#mkp .kecat [data-k^="ecat:"]').count()).toBe(9);
    expect(s.lbl).toBe(LBL[lang][0]); expect(s.on).toBe(0);
    expect(await p.locator('#mkp .kesec[data-c="0"] button').first().textContent()).toBe('💪');
    expect(await p.locator('#mkp .kesec button').count()).toBeGreaterThan(1700);
    // every category has the same 4 rows (a long ZWJ sequence drawn as several glyphs must not stretch its rows)
    const rows = await p.evaluate(() => [...document.querySelectorAll('#mkp .kesec')].map(x => [...x.querySelectorAll('button')].slice(0, 4).map(b => Math.round(b.getBoundingClientRect().height)).join(',')));
    expect(new Set(rows).size).toBe(1);
    // the field and the bottom bar of the sheet stay above the keyboard
    const top = await p.evaluate(() => document.getElementById('mkp').getBoundingClientRect().top);
    const tb = await p.locator(TA).boundingBox(); expect(tb.y + tb.height).toBeLessThanOrEqual(top + 1);
    if (SHOT && lang === 'uk') await p.screenshot({ path: SHOT + '/1-panel.png' });

    // drag left scrolls the grid, does not type, and the category follows
    const box = await p.locator('#mkp .kesc').boundingBox();
    await p.mouse.move(box.x + box.width - 20, box.y + 60); await p.mouse.down();
    for (let i = 1; i <= 12; i++) { await p.mouse.move(box.x + box.width - 20 - i * 40, box.y + 60); await H.W(p, 16); }
    await p.mouse.up(); await H.W(p, 900);
    s = await st(p);
    expect(s.sl).toBeGreaterThan(400);
    expect(s.lbl).toBe(LBL[lang][2]); expect(s.on).toBe(1);
    expect(await val(p)).toBe('');

    // jump by the category icon
    await key(p, 'ecat:4').tap(); await H.W(p, 150);
    s = await st(p);
    const off = await p.evaluate(() => document.querySelector('#mkp .kesec[data-c="4"]').offsetLeft);
    expect(s.sl).toBe(Math.min(off, await p.evaluate(() => { const sc = document.querySelector('#mkp .kesc'); return sc.scrollWidth - sc.clientWidth; })));
    expect(s.lbl).toBe(LBL[lang][1]); expect(s.on).toBe(4);
    if (SHOT && lang === 'uk') await p.screenshot({ path: SHOT + '/2-activity.png' });

    // insert: ZWJ sequence, flag, simple emoji; ⌫ deletes each one whole
    await key(p, 'c:🏋️‍♀️').tap();
    await key(p, 'ecat:8').tap(); await key(p, 'c:🇺🇦').tap();
    await key(p, 'ecat:1').tap(); await key(p, 'c:😀').tap();
    expect(await val(p)).toBe('🏋️‍♀️🇺🇦😀');
    await key(p, 'bs').tap(); expect(await val(p)).toBe('🏋️‍♀️🇺🇦');
    await key(p, 'bs').tap(); expect(await val(p)).toBe('🏋️‍♀️');
    await key(p, 'bs').tap(); expect(await val(p)).toBe('');

    // skin tone: long press, slide to the 3rd tone, release → inserted and remembered
    await key(p, 'ecat:0').tap(); await H.W(p, 100);
    const b = key(p, 'c:👍'); const bb = await b.boundingBox();
    await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await H.W(p, 650);
    await expect(p.locator('#mkpop.kalts span')).toHaveCount(6);
    if (SHOT && lang === 'uk') await p.screenshot({ path: SHOT + '/3-tone.png' });
    const sp = await p.locator('#mkpop.kalts span').nth(3).boundingBox();
    await p.mouse.move(sp.x + sp.width / 2, sp.y + sp.height / 2); await H.W(p, 50); await p.mouse.up(); await H.W(p, 150);
    expect(await val(p)).toBe('👍🏽');
    expect(await key(p, 'c:👍🏽').count()).toBe(1);
    expect(await p.evaluate(() => JSON.parse(localStorage.getItem('tb_emt'))['👍'])).toBe(3);

    // letters: ⌫ also deletes an emoji whole (with and without Intl.Segmenter)
    await key(p, 'abc').tap(); await H.W(p, 100);
    await p.evaluate(s => { const e = document.querySelector(s); e.value = 'ok 👩‍👩‍👧‍👦'; e.setSelectionRange(e.value.length, e.value.length); }, TA);
    await key(p, 'bs').tap(); expect(await val(p)).toBe('ok ');
    await p.evaluate(s => { const e = document.querySelector(s); e.value = 'a🧑🏽‍🤝‍🧑🏽🏴󠁧󠁢󠁳󠁣󠁴󠁿'; e.setSelectionRange(e.value.length, e.value.length); Intl.Segmenter = undefined; }, TA);
    await key(p, 'bs').tap(); expect(await val(p)).toBe('a🧑🏽‍🤝‍🧑🏽');
    await key(p, 'bs').tap(); expect(await val(p)).toBe('a');

    // recent: reopen → the used emoji come first, the toned one in its tone
    await key(p, 'done').tap(); await H.W(p, 200);
    await p.locator(TA).tap(); await H.W(p, 300);
    await key(p, 'emoji').tap(); await H.W(p, 200);
    const rec = await p.evaluate(() => [...document.querySelectorAll('#mkp .kesec[data-c="0"] button')].slice(0, 5).map(b => b.textContent));
    expect(rec.slice(0, 4)).toEqual(['👍🏽', '😀', '🇺🇦', '🏋️‍♀️']);
    expect(await p.locator('#mkp .kesec[data-c="0"] button').count()).toBe(32);
    expect(p.errs).toEqual([]);
  });
}
