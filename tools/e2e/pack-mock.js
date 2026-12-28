// /api/mplan/upd of the live server for workouts with bs (28.12, src/app/coach/plan-base.js): the change of one phone = what differs from the version it began from; exercises, date and name are
// joined one by one. Without bs the text is stored as it came (the server before 28.12 for one phone). API_PACK=<path to pack.js of the server> runs the specs with the real code.
const zlib = require('zlib');
const dec = s => JSON.parse(s[0] === 'z' ? zlib.inflateRawSync(Buffer.from(s.slice(1), 'base64url')) : Buffer.from(s.slice(1), 'base64url'));
const enc = o => 'z' + zlib.deflateRawSync(JSON.stringify(o)).toString('base64url');
const js = t => { let e = 5381; for (let n = 0; n < t.length; n++) e = ((e << 5) + e + t.charCodeAt(n)) | 0; return (e >>> 0).toString(36); };
const J = JSON.stringify, body = w => J([w.d, w.n, w.i, w.lb || []]);
const ex = w => new Map((w.i || []).map((e, j) => { const lb = (w.lb || []).includes(j); return [js(e[0]), { e, lb, h: js(J([e[0], e[1], e[2] || '', lb ? 1 : 0])) + (e[3] ? '+' : '') }]; }));
function one(x, w) {
  const { bs, ...c } = w;
  if (typeof bs !== 'string' || !x) return [c];
  const [rv, d, n, ...B0] = bs.split('|');
  let r = c;
  if (x.rv >= +rv) {
    if (d === undefined) r = { ...c, d: x.d, n: x.n, i: x.i, lb: x.lb };
    else {
      const B = new Map(B0.map(y => y.split('.'))), X = ex(x), N = ex(c), L = [];
      for (const [k, y] of N) if (B.get(k) !== y.h) L.push(y); else if (X.has(k)) L.push(X.get(k));
      [...X].forEach(([k, y], j) => N.has(k) || B.has(k) || L.splice(j, 0, y));
      const lb = L.map((y, j) => (y.lb ? j : -1)).filter(j => j >= 0);
      r = { ...c, d: js(c.d) === d ? x.d : c.d, n: js(c.n) === n ? x.n : c.n, i: L.map(y => y.e), lb: lb.length ? lb : undefined };
    }
    r.rv = body(r) === body(x) ? Math.max(x.rv, c.rv) : Math.max(x.rv + 1, c.rv);
  }
  return [r, body(r) !== body(c) || r.rv !== c.rv ? { id: r.id, d: r.d, n: r.n, i: r.i, lb: r.lb, rv: r.rv } : null];
}
// → [text to store, workouts for the phone]
module.exports = async function join(a, b, at) {
  if (process.env.API_PACK) { const { mergeW } = await import(require('path').resolve(process.env.API_PACK)); const [w, , back] = await mergeW(a, at, b); return [w, back]; }
  try {
    const pack = b[0] === 'W', n = dec(pack ? b.slice(1) : b), o = dec(pack ? a.slice(1) : a), back = [];
    if (!(pack ? n.wk : [n]).some(w => w.bs)) return [b, back];
    const f = w => { const [r, q] = one((pack ? o.wk : [o]).find(x => x.id === w.id), w); q && back.push(q); return r; };
    return [pack ? 'W' + enc({ ...n, wk: n.wk.map(f) }) : enc(f(n)), back];
  } catch { return [b, []]; }
};
