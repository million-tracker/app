// Owner 16.12 («по очереди», review item 1): uncaught errors on the phone reach the server by themselves (/api/err),
// without personal data: error text, place in the code, version, screen, last button, language, platform. No Telegram ID, no names,
// no long numbers, no page address (initData lives there). Network failures are not reported. One error once a day per phone.
const { test, expect } = require('../fixtures');

for (const lang of ['uk', 'ru', 'en']) {
  test('uncaught errors are reported once, without personal data (' + lang + ')', async ({ phone, api }) => {
    test.setTimeout(60000);
    const p = await phone({ lang, first: 'Олег' });
    await p.open();
    const hi = await p.evaluate(() => (document.body.innerText.match(/\d\d\.\d\d · \d\d:\d\d/) || [''])[0]);
    await p.act('tab', 'food');
    await p.evaluate(() => {
      setTimeout(() => { throw new TypeError('Cannot read properties of undefined (reading "w") "Олег Петренко 380671234567 oleg@mail.com"'); });
      Promise.reject(new Error('x.map is not a function'));
      Promise.reject(new TypeError('Failed to fetch'));       // network: not a bug, not sent
      Promise.reject(new Error('cloud-read'));                // no Telegram connection: not sent
    });
    await p.waitForTimeout(4500);
    const mine = (api.err || []).filter(x => x._uid === p.uid);
    expect(mine.map(x => x.m)).toEqual(expect.arrayContaining([expect.stringMatching(/x\.map is not a function/), expect.stringMatching(/reading "w"/)]));
    expect(mine.length).toBe(2);
    const raw = JSON.stringify(mine.map(({ _uid, _init, ...x }) => x));
    for (const bad of ['Олег', 'Петренко', '380671234567', 'oleg@mail', String(p.uid), 'tgWebApp', 'github.io', 'initData']) expect(raw, bad).not.toContain(bad);
    for (const x of mine) {
      expect(x._init, 'signed by Telegram like every request').toBe(true);
      expect(x.l).toBe(lang); expect(x.p).toBe('ios'); expect(x.sc).toMatch(/^food/);
      if (hi) expect(x.v).toBe(hi);
    }
    // the same errors again and after a restart: not sent again today
    await p.evaluate(() => { Promise.reject(new Error('x.map is not a function')); });
    await p.open();
    await p.evaluate(() => { Promise.reject(new Error('x.map is not a function')); });
    await p.waitForTimeout(4000);
    expect((api.err || []).filter(x => x._uid === p.uid).length).toBe(2);
    // at most 10 different errors a day per phone
    await p.evaluate(() => { for (let i = 0; i < 14; i++) Promise.reject(new Error('err ' + 'abcdefghijklmn'[i])); });
    await p.waitForTimeout(4000);
    await p.open();
    await p.evaluate(() => { for (let i = 0; i < 4; i++) Promise.reject(new Error('later ' + 'abcd'[i])); });
    await p.waitForTimeout(4000);
    expect((api.err || []).filter(x => x._uid === p.uid).length).toBe(10);
    expect(p.errs.filter(e => !/reading "w"|eval at evaluate/.test(e)), 'only the errors the test made').toEqual([]);
  });
}

test('old server without /api/err: no error on the page', async ({ phone, api }) => {
  api.noErr = true;
  const p = await phone({});
  await p.open();
  await p.evaluate(() => { Promise.reject(new Error('y is not defined')); });
  await p.waitForTimeout(4000);
  expect(api.log.filter(x => x.uid === p.uid && x.p === '/api/err').map(x => x.st)).toEqual([404]);
  expect(p.errs.filter(e => !/eval at evaluate/.test(e)), 'only the error the test made').toEqual([]);
});
