// UI helpers shared by the specs: plan editor and workout screen, typed with the Million keyboard like a person would.
const W = (p, ms) => p.waitForTimeout(ms);

// type with the Million keyboard (#mkp)
async function kb(p, str) {
  for (const ch of String(str)) { const k = ch === ',' || ch === '.' ? 'dot' : ch; await p.locator('#mkp [data-k="' + k + '"]').tap(); await W(p, 40); }
}
async function tapField(p, sel) { const m = p.locator(sel).first(); await m.scrollIntoViewIfNeeded(); await m.tap(); await W(p, 200); }
async function typeIn(p, sel, v) { await tapField(p, sel); await kb(p, v); await p.locator('#mkp [data-k=done]').tap(); await W(p, 150); }

// ---- plan editor (#sheetBody) ----
// set a plan-editor field: exercise i, set j, f = 'w' | 'r'
const pf = (i, j, f) => `#sheetBody input.mi[data-pi="${i}"][data-pj="${j}"][data-pf="${f}"]`;
// name: a string, or {uk, ru, en} (the catalog shows names in the app language)
async function addEx(p, name) {
  if (typeof name === 'object') name = name[p.lang];
  await p.act('ppick'); await W(p, 300);
  const x = await p.evaluate(n => { const bs = [...document.querySelectorAll('#sheetBody [data-a=ppk]')]; const b = bs.find(e => (e.firstChild && e.firstChild.textContent.trim()) === n) || bs.find(e => e.textContent.trim().startsWith(n)); return b ? b.dataset.x : null; }, name);
  if (!x) throw new Error('exercise not in the list: ' + name);
  await p.act('ppk', x); await W(p, 400);
}
// arr = [[w, r, type]]; w null = leave empty; type 'w' warm-up, 'p' ramp-up
async function setSets(p, i, arr) {
  let n = await p.locator(`#sheetBody input.mi[data-pi="${i}"][data-pf="r"]`).count();
  while (n < arr.length) { await p.act('psdup', i + ':' + (n - 1)); n++; }
  while (n > arr.length) { await p.act('psdel', i + ':' + (n - 1)); n--; }
  for (let j = 0; j < arr.length; j++) {
    const [w, r, t] = arr[j];
    if (w != null) await typeIn(p, pf(i, j, 'w'), w);
    await typeIn(p, pf(i, j, 'r'), r);
    for (let k = 0; k < (t === 'w' ? 1 : t === 'p' ? 2 : 0); k++) await p.act('pswu', i + ':' + j);
  }
}
const today = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10); // Kyiv date (close enough for tests run by day)
async function setDate(p, d) {
  await p.evaluate(d => { const e = document.querySelector('#pdate'); e.value = d; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, d);
  await W(p, 200);
}
// opens the editor (own: pnew; client: clplan <name>), builds the plan, saves it.
// ex = [{n: name, s: [[w, r, t]], ss: true (superset with the previous)}]
async function makePlan(p, { name, ex, who, date }) {
  if (who) { await p.act('clcardh', who); await p.act('clplan', who); } else await p.act('pnew');
  await W(p, 500);
  await p.act('pemode', 'man');
  await p.locator('#pname').fill(name);
  await setDate(p, date || today());
  for (let i = 0; i < ex.length; i++) { await addEx(p, ex[i].n); if (ex[i].ss) await p.act('pss', String(i)); }
  for (let i = 0; i < ex.length; i++) await setSets(p, i, ex[i].s);
  await p.act('psave'); await W(p, 700);
  const err = await p.evaluate(() => { const e = document.querySelector('#perr'); return e && e.getClientRects().length ? e.innerText.trim() : ''; });
  if (err) throw new Error('plan not saved: ' + err);
  if (!who && await p.evaluate(() => !document.getElementById('sheet').hidden)) await p.act('close'); // a client plan returns to the client card
}

// ---- workout (#view) ----
async function startPlan(p) {
  if (!(await p.locator('#view [data-a=finish]').count())) {
    const id = await p.locator('[data-a=pstart]').first().getAttribute('data-x');
    await p.act('pstart', id); await W(p, 800);
  }
  await p.act('help', 'x');
}
// opens card k (the «open» action toggles, so check and retry once)
async function openCard(p, k) {
  const vis = () => p.evaluate(k => [...document.querySelectorAll(`#view input.wsv[data-sv^="${k}:"],#view input.win[data-x="${k}"],#view [data-a=cdone][data-x="${k}"]`)].some(e => e.getClientRects().length), k);
  for (let i = 0; i < 4; i++) {
    if (await vis()) return;
    if (i % 2 === 0) await p.act('open', k); else await W(p, 400);
  }
  throw new Error('card ' + k + ' does not open');
}
const cards = async p => (await p.acts('#view [data-a=open]')).map(x => x.x);
// workout inputs of the open card: [[key, value]] (wsv = set weight/reps "k:j:w|r", win = superset round field)
const inputs = p => p.evaluate(() => [...document.querySelectorAll('#view input.wsv,#view input.win,#view input.rin')].filter(e => e.getClientRects().length).map(e => [e.dataset.sv || (e.className.split(' ')[0] + ':' + e.dataset.x), e.value]));
async function finish(p) {
  await p.act('close');
  const f = p.locator('#view [data-a=finish]'); await f.scrollIntoViewIfNeeded(); await f.tap(); await W(p, 500);
  if (await p.locator('#sheetBody [data-a=finishok]').count()) await p.act('finishok'); else if (await f.count()) await f.tap();
  await W(p, 1200);
}

module.exports = { W, kb, tapField, typeIn, addEx, setSets, makePlan, setDate, today, startPlan, openCard, cards, inputs, finish };
