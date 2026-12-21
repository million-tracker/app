// Held ⌫ of the Million keyboard stops when the finger lifts, even if the key left the page (bug 21.12, owner: «комментарий после вставки
// иногда стирается самим приложением»): ⌫ held until the note is empty re-draws the keyboard (capital letters), the pressed key is replaced,
// and on iPhone its pointerup goes to the removed key, never to #mkp — the repeat ran on and erased the comment pasted next. uk/ru/en.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

for (const lang of ['uk', 'ru', 'en']) {
  test(`held backspace stops after the key is re-drawn (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await H.makePlan(p, { name: 'B', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[30, 10]] }] });
    await H.startPlan(p);
    const k = (await H.cards(p))[0]; await H.openCard(p, k);
    const note = '#view #exn';
    await H.tapField(p, note);
    await p.evaluate(s => { const e = document.querySelector(s); e.value = 'ab'; e.dispatchEvent(new Event('input', { bubbles: true })); e.setSelectionRange(2, 2); }, note);
    // press ⌫ (as iPhone does: the key keeps the touch), hold until the note is empty and the keyboard re-drew
    const redrawn = await p.evaluate(async () => {
      const key = document.querySelector('#mkp button[data-k="bs"]');
      const ev = t => new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true });
      key.dispatchEvent(ev('pointerdown'));
      await new Promise(r => setTimeout(r, 1200));
      const gone = !key.isConnected;
      key.dispatchEvent(ev('pointerup')); // reaches only the removed key
      return gone;
    });
    expect(redrawn, 'the pressed ⌫ was re-drawn (the case from the bug)').toBe(true);
    expect(await p.locator(note).inputValue()).toBe('');
    // the finger lifted somewhere on the page; then a comment is pasted
    await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch' })));
    const txt = 'Скажи як буде відчуватися останній підхід 💪';
    await p.evaluate(([s, t]) => { const e = document.querySelector(s); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, [note, txt]);
    await H.W(p, 1200);
    expect(await p.locator(note).inputValue()).toBe(txt);
    expect(p.errs).toEqual([]);
  });

  test(`held backspace on iPhone without any pointerup stops at an empty field (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.open();
    await H.makePlan(p, { name: 'B', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[30, 10]] }] });
    await H.startPlan(p);
    const k = (await H.cards(p))[0]; await H.openCard(p, k);
    const note = '#view #exn';
    await H.tapField(p, note);
    await p.evaluate(s => { const e = document.querySelector(s); e.value = 'abc'; e.dispatchEvent(new Event('input', { bubbles: true })); e.setSelectionRange(3, 3); }, note);
    await p.evaluate(async () => {
      const key = document.querySelector('#mkp button[data-k="bs"]');
      key.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 8, pointerType: 'touch' }));
      await new Promise(r => setTimeout(r, 1200)); // no pointerup at all
    });
    const txt = 'Pasted comment';
    await p.evaluate(([s, t]) => { const e = document.querySelector(s); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, [note, txt]);
    await H.W(p, 1000);
    expect(await p.locator(note).inputValue()).toBe(txt);
    expect(p.errs).toEqual([]);
  });
}
