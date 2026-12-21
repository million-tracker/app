// Space-bar trackpad reaches the start of a wrapped line (bug 21.12, owner: «курсор не перемещается в начало строки нажатием кнопки пробел»).
// On iPhone (WebKit) the range of the first character of a wrapped line lists an empty rect at the end of the line above first; the caret
// stopped after the first letter («п|оставить»). Chromium does not do that, so the test makes Range.getClientRects answer like WebKit. uk/ru/en.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

// WebKit-like rects: a one-character range at the start of a visual line gets an empty rect at the end of the line above, listed first
const webkitRects = () => {
  const orig = Range.prototype.getClientRects;
  Range.prototype.getClientRects = function () {
    const L = orig.call(this);
    const n = this.startContainer, a = this.startOffset;
    if (n.nodeType !== 3 || a < 1 || this.endOffset - a > 2 || !L.length) return L;
    const R = document.createRange(); R.setStart(n, a - 1); R.setEnd(n, a);
    const P = orig.call(R); if (!P.length) return L;
    const p = P[P.length - 1], r = L[0];
    if (p.top >= r.top - 2) return L; // same line: nothing to add
    const out = [new DOMRect(p.right, p.top, 0, p.height), ...L];
    out.item = i => out[i];
    return out;
  };
};
const TXT = {
  uk: 'Махи назад. Дивись техніку. Зміни положення фігурки, подивись як треба поставити щоб напруга в сідницях була 70%  Корпус у нахилі паралельно підлозі, коліно згинаємо на 45*  зусилля розвиваємо в кульшовому суглобі ✅\nСкажи як відчуватиметься останній підхід 💪 😊',
  ru: 'Махи назад. Смотри технику.Поменяй положение фигурке, посмотри как нужно поставить чтобы напряжение в ягодицах было 70%  Корпус в наклоне параллельно полу, колено сгибаем на 45*  усилие развиваем в тазобедренном суставе✅\nСкажи как будет ощущатся последний подход 💪 😊',
  en: 'Leg swings back. Watch the technique. Change the figure position, see how to place it so the glutes feel 70%  Torso parallel to the floor, knee bent at 45*  push from the hip joint ✅\nTell me how the last set feels 💪 😊',
};
for (const lang of ['uk', 'ru', 'en']) {
  test(`trackpad reaches the start of every wrapped line (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.context().addInitScript(webkitRects);
    await p.open();
    await H.makePlan(p, { name: 'T', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[30, 10]] }] });
    await H.startPlan(p);
    const k = (await H.cards(p))[0]; await H.openCard(p, k);
    const TA = '#view #exn', v = TXT[lang];
    await H.tapField(p, TA);
    await p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [TA, v]);
    await H.W(p, 300);
    // starts of the visual lines, by the browser's own layout of the textarea (no WebKit quirk in caretPositionFromPoint)
    const starts = await p.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3, out = []; for (let y = r.top + parseFloat(cs.paddingTop) + 2; y < r.bottom - 2; y += lh / 3) { const c = document.caretPositionFromPoint(r.left + 2, y); c && out.push(c.offset); } return [...new Set(out)].filter(o => o > 0 && /\s/.test(e.value[o - 1])); }, TA);
    expect(starts.length).toBeGreaterThan(2);
    const cdp = await p.context().newCDPSession(p);
    const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    for (const st of starts) {
      if (v[st - 1] === '\n') continue; // a hard line break always worked
      await p.evaluate(([s, at]) => { const e = document.querySelector(s); e.setSelectionRange(at, at); }, [TA, st + 4]);
      await H.W(p, 100);
      const sp = await p.locator('#mkp [data-k=sp]').boundingBox();
      const x0 = sp.x + sp.width / 2, y0 = sp.y + sp.height / 2;
      await T('touchStart', x0, y0); await H.W(p, 500);
      for (let dx = -5; dx >= -160; dx -= 5) { await T('touchMove', x0 + dx, y0); await H.W(p, 15); }
      await T('touchEnd'); await H.W(p, 350);
      expect(await p.evaluate(s => document.querySelector(s).selectionStart, TA), `line starting with «${v.slice(st, st + 8)}»`).toBe(st);
    }
    expect(await p.locator(TA).inputValue()).toBe(v);
    expect(p.errs).toEqual([]);
  });
}
