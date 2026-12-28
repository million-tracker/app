// /api/mplan/upd of the live server with mb = the numbered changes of the phone (28.12, src/app/coach/plan-base.js): only the changed fields are taken from the copy of the phone, a change with a number
// that was here already does nothing. Without mb the text is stored as it came (one old phone). API_PACK=<path to pack.js of the server> runs the specs with the real code.
const zlib = require('zlib');
const dec = s => JSON.parse(s[0] === 'z' ? zlib.inflateRawSync(Buffer.from(s.slice(1), 'base64url')) : Buffer.from(s.slice(1), 'base64url'));
const enc = o => 'z' + zlib.deflateRawSync(JSON.stringify(o)).toString('base64url');
const js = t => { let e = 5381; for (let n = 0; n < t.length; n++) e = ((e << 5) + e + t.charCodeAt(n)) | 0; return (e >>> 0).toString(36); };
const J = JSON.stringify, body = w => J([w.d, w.n, w.i, w.lb || []]);
const keys = w => { if (Array.isArray(w.k) && w.k.length === w.i.length) return w.k; const S = new Set(); return w.i.map(e => { const n = 'n' + js(e[0]); let x = n; for (let q = 1; S.has(x); q++) x = n + '.' + q; S.add(x); return x; }); };
const ex = w => { let h = ''; const K = keys(w); return new Map(K.map((k, j) => { const on = j > 0 && w.i[j][3] === 1; if (!on) h = k; return [k, { e: [w.i[j][0], w.i[j][1], w.i[j][2] || ''], lb: (w.lb || []).includes(j), l: on ? h : '' }]; })); };
function one(x, w, m, P) {
  const S = P[w.id] || (P[w.id] = {}), T = { ...S }, X = ex(x), W = ex(w), has = f => m.o[f] && m.o[f][1] > (T[m.o[f][0]] || 0);
  for (const [d, n] of [...Object.values(m.o), ...Object.entries(m.s || {}), ...(m.u ? [m.u] : [])]) S[d] = Math.max(S[d] || 0, n);
  if (m.u && m.u[1] > (T[m.u[0]] || 0)) { const r = { ...w, rv: Math.max(x.rv + 1, w.rv) }; return [r, { id: r.id, d: r.d, n: r.n, i: r.i, lb: r.lb, k: keys(r), rv: r.rv }]; }
  const [A, B] = has('o') ? [W, X] : [X, W], L = [...A.keys()]; let at = -1;
  for (const k of B.keys()) { const j = L.indexOf(k); if (j >= 0) at = j; else L.splice(++at, 0, k); }
  const R = L.map(k => { const a = X.get(k), b = W.get(k), y = has('e:' + k) ? b : a; return y && { ...y, k, l: has('l:' + k) ? (b ? b.l : '') : a ? a.l : '' }; }).filter(Boolean);
  const i = R.map((y, j) => { const p = R[j - 1], ss = p && y.l && (p.k === y.l || p.l === y.l); return [...y.e.slice(0, 2), ...(y.e[2] || ss ? [y.e[2]] : []), ...(ss ? [1] : [])]; }), lb = R.flatMap((y, j) => (y.lb ? [j] : []));
  const r = { ...w, d: has('d') ? w.d : x.d, n: has('n') ? w.n : x.n, i, lb: lb.length ? lb : undefined, k: R.map(y => y.k) };
  r.rv = body(r) === body(x) ? Math.max(x.rv, w.rv) : Math.max(x.rv + 1, w.rv);
  return [r, body(r) !== body(w) || r.rv !== w.rv || J(keys(w)) !== J(r.k) ? { id: r.id, d: r.d, n: r.n, i: r.i, lb: r.lb, k: r.k, rv: r.rv } : null];
}
// a = stored, b = came, q = { mb, bs, sid, auth }, P = what is kept between the requests ({ p }) → [text to store, workouts for the phone]; null = 409, an older app would take back a newer change
module.exports = async function join(a, b, at, q, P) {
  if (process.env.API_PACK) { const { mergeW } = await import(require('path').resolve(process.env.API_PACK)); try { const [w, p, back] = await mergeW(a, at, b, P.p || {}, q); P.p = p; return [w, back]; } catch (e) { if (e.message === 'old app') return null; throw e; } }
  try {
    const pack = b[0] === 'W', n = dec(pack ? b.slice(1) : b), o = dec(pack ? a.slice(1) : a), back = []; P.p = P.p || {};
    if (!q.mb) return [b, back];
    const f = w => { const x = (pack ? o.wk : [o]).find(x => x.id === w.id); if (!x) return w; const [r, z] = one(x, w, q.mb.w[w.id] || { o: {} }, P.p); z && back.push(z); return r; };
    return [pack ? 'W' + enc({ ...n, wk: n.wk.map(f) }) : enc(f(n)), back];
  } catch { return [b, []]; }
};
