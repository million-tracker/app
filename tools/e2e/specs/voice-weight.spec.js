// Voice input of the Million keyboard (🎤) never writes into a set's weight (bug 21.12: «Let's Baby» in the weight of set 1):
// the last phrase arrives after 🎤 is stopped, when the focus is already in the weight field — it goes to the end of the note
// where 🎤 was pressed. Any number field drops letters typed by the phone's own dictation. uk/ru/en.
const { test, expect } = require('../fixtures');
const H = require('../helpers');

// fake SpeechRecognition: the test fires results with window.__say(text, final)
const fakeSR = () => {
  window.__srs = [];
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    constructor() { window.__srs.push(this); this.on = false; }
    start() { this.on = true; }
    stop() { this.on = false; }
  };
  window.__say = (t, fin = true) => {
    const r = window.__srs[window.__srs.length - 1];
    const x = [{ transcript: t }]; x.isFinal = fin;
    r.onresult && r.onresult({ resultIndex: 0, results: [x] });
  };
};

for (const lang of ['uk', 'ru', 'en']) {
  test(`voice note never lands in the weight field (${lang})`, async ({ phone }) => {
    const p = await phone({ lang });
    await p.context().addInitScript(fakeSR);
    await p.open();
    await H.makePlan(p, { name: 'V', ex: [{ n: { uk: 'Жим лежачи', ru: 'Жим лёжа', en: 'Bench press' }, s: [[90, 10], [90, 10]] }] });
    await H.startPlan(p);
    const k = (await H.cards(p))[0]; await H.openCard(p, k); await H.W(p, 300);
    const note = '#view #exn', wt = `#view input.wsv[data-sv="${k}:0:w"]`, wt2 = `#view input.wsv[data-sv="${k}:1:w"]`;

    // 🎤 in the note: a phrase while the note is focused goes to the caret
    await H.tapField(p, note);
    await p.locator('#mkp [data-k=mic]').tap(); await H.W(p, 100);
    await p.evaluate(() => window.__say('перша фраза'));
    expect(await p.locator(note).inputValue()).toBe('Перша фраза');

    // the user moves on to the weight field, then the recogniser delivers its last phrase (after stop())
    await H.tapField(p, wt);
    expect(await p.evaluate(() => window.__srs[window.__srs.length - 1].on), '🎤 stops when the field changes').toBe(false);
    await p.evaluate(() => window.__say("Let's Baby"));
    await p.evaluate(() => window.__say('Збільше', false));
    await H.W(p, 200);
    expect(await p.locator(wt).inputValue()).toBe('90');
    expect(await p.locator(wt2).inputValue()).toBe('90');
    expect(await p.locator(note).inputValue()).toBe("Перша фраза Let's Baby");
    await p.locator('#mkp [data-k=done]').tap(); await H.W(p, 300);

    // the phone's own dictation into a number field: letters dropped, digits kept
    const typed = await p.evaluate(s => { const e = document.querySelector(s); e.value = 'Let’s Baby'; e.dispatchEvent(new Event('input', { bubbles: true })); const a = e.value; e.value = '92,5 кг'; e.dispatchEvent(new Event('input', { bubbles: true })); return [a, e.value]; }, wt);
    expect(typed).toEqual(['', '92,5']);
    const act = await p.store('act') || JSON.parse(await p.evaluate(() => localStorage.getItem('tb_actm')));
    expect(JSON.stringify([act.sets, act.rd, act.plan])).not.toMatch(/Baby|Збільш|NaN|null/);
    expect(act.notes[k]).toBe("Перша фраза Let's Baby");
    expect(p.errs).toEqual([]);
  });
}
