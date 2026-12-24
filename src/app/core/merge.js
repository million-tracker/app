/* 24.12 (owner's list of 7, item 1): two devices of one account are open, or one changed a list while the other was away. Before, a device wrote its whole list from memory
   and everything the other one had added meanwhile went away without a trace. Now, for the lists a person fills in (SyK):
   - before a write the cloud is looked at (one short read, SyPre); it holds something else → both lists are joined record by record (SyM) against what the cloud held before the change (SyB);
   - a list another device changed is taken into memory too (SyMem): when the app is shown, once a minute and after every join.
   Rule for one record: changed on one device → that change; deleted on one and not touched on the other → deleted; deleted here and changed there → the changed one stays;
   changed on both → the change made a moment ago wins, a change that waited for the network yields; the losing text goes to the quarantine. docs/zones/data.md «Two devices». */
const SyK = /^(ex|plans|cl|idx|ridx|labs|clab|meas|cmeas|cwell|mwell|foods)$/,
  SyO = /^(clab|cmeas|cwell)$/ /* {client: list} */,
  SyTx = {} /* the cloud's text of a key as last read or confirmed */,
  SyQ = {} /* keys whose cloud value is being looked at before a write */,
  SyNo = new Set() /* the cloud did not answer before the write: ss begins with the check, not with the write */,
  SyNl = {
    idx: new Set(),
    ridx: new Set(),
  } /* numbers of another device's workouts / reports that could not be read yet: they stay in the list */,
  SyC = {};
let SyX = null /* exercise numbers to move, found while the app starts: {old: new} */,
  SyT = 0;
/* the records of a value: [[key, record]], null = not a list that can be joined */
function SyL(t, v) {
  const x = v == null || v === "" ? (SyO.test(t) ? {} : []) : zt(v, null),
    L = [],
    S = new Set(),
    add = (p, r) => {
      let k = DvO(r) ? (r.id ?? r.d ?? r.n) : Array.isArray(r) ? r[0] : r;
      k = p + (k == null || typeof k == "object" ? "?" + PlH(JSON.stringify(r)) : t === "foods" ? String(k).toLowerCase() : k);
      let q = k;
      for (let i = 2; S.has(q); i++) q = k + "\u0002" + i;
      S.add(q);
      L.push([q, r]);
    };
  if (!SyO.test(t)) {
    if (!Array.isArray(x)) return null;
    x.forEach(r => add("", r));
    return L;
  }
  if (!DvO(x)) return null;
  for (const n in x) {
    if (!Array.isArray(x[n])) return null;
    L.push([n + "\u0001", null]);
    x[n].forEach(r => add(n + "\u0001", r));
  }
  return L;
}
const SyH = r => PlH(JSON.stringify(r));
/* what an unsent copy remembers about the cloud's text before the change: {record key: hash}, for the exercises the names themselves */
function SyS(t, v) {
  if (!SyK.test(t) || v == null) return null;
  if (SyC[t] && SyC[t][0] === v) return SyC[t][1];
  let b = null;
  if (t === "ex") {
    b = v === "" ? [] : zt(v, null);
    Array.isArray(b) || (b = null);
  } else {
    const L = SyL(t, v);
    if (L) {
      b = {};
      for (const [k, r] of L) b[k] = SyH(r);
    }
  }
  SyC[t] = [v, b];
  return b;
}
/* the start to compare with: of the unsent copy, else the last known text of the cloud */
function SyB(t) {
  if (t === "plans") {
    const m = zt(localStorage.getItem("tb_bk_pt"), null);
    if (m && m.u === PjU()) return m.b || null;
  } else {
    const e = CqG(t);
    if (e) return e.b || null;
  }
  return SyS(t, SyTx[t]);
}
/* fields the app writes by itself do not make a conflict a person should know about */
function SyD(t, x, z) {
  const c = r => {
    if (!DvO(r)) return JSON.stringify(r);
    if (t === "plans") return JSON.stringify([r.date, r.name || "", r.items, r.who || "", r.done || "", r.st || ""]);
    const { sh, shl, sno, at, ...y } = r;
    return JSON.stringify(t === "cl" ? y : r);
  };
  return c(x) !== c(z);
}
/* b = the start, m = this phone, c = the cloud, F = this phone's change was made a moment ago → {v: the joined text, q: the records that lost, f: exercise numbers to move}; null = cannot be joined */
function SyM(t, b, m, c, F) {
  if (!b || !c) return null;
  if (t === "ex") return SyE(b, zt(m, null), zt(c, null));
  const M = SyL(t, m),
    C = SyL(t, c);
  if (!M || !C || Array.isArray(b)) return null;
  const mm = new Map(M),
    cm = new Map(C),
    has = k => Object.prototype.hasOwnProperty.call(b, k),
    q = [],
    R = [];
  for (const [k, x] of C) {
    if (!mm.has(k)) {
      (!has(k) || SyH(x) !== b[k]) && R.push([k, x]);
      continue;
    }
    const y = mm.get(k),
      hx = SyH(x),
      hy = SyH(y);
    if (hx === hy || (has(k) && hy === b[k])) R.push([k, x]);
    else if (has(k) && hx === b[k]) R.push([k, y]);
    else {
      R.push([k, F ? y : x]);
      SyD(t, x, y) && q.push([k, F ? x : y]);
    }
  }
  /* records only this phone has: added or changed here stay; the same coach plan or the same new client that came to both devices stays once */
  const P = t === "plans" ? new Set(C.filter(x => !has(x[0]) && DvO(x[1]) && x[1].cpid && !x[1].who).map(x => x[1].cpid)) : null,
    N = t === "cl" ? new Set(C.filter(x => DvO(x[1])).map(x => String(x[1].n).trim().toLowerCase())) : null,
    A = M.filter(([k, y]) => {
      if (cm.has(k) || (has(k) && SyH(y) === b[k])) return !1;
      if (!DvO(y) || has(k)) return !0;
      if (P && y.cpid && !y.who && P.has(y.cpid) && !(o.act && o.act.pid === y.id)) return !1;
      return !(N && y.v && N.has(String(y.n).trim().toLowerCase()));
    });
  let V;
  if (SyO.test(t)) {
    V = {};
    for (const [k, r] of [...R, ...A]) {
      const i = k.indexOf("\u0001"),
        n = k.slice(0, i),
        l = Object.prototype.hasOwnProperty.call(V, n) ? V[n] : (V[n] = []);
      i < k.length - 1 && l.push(r);
    }
    t === "clab" || (A.length && Object.values(V).forEach(SySo));
  } else {
    const r = R.map(x => x[1]),
      z = A.map(x => x[1]);
    V = t === "foods" || t === "idx" || t === "ridx" ? z.concat(r) : r.concat(z);
    z.length && (t === "plans" ? V.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)) : /^m/.test(t) && SySo(V));
    t === "foods" && (V = V.slice(0, 40));
  }
  return { v: JSON.stringify(V), q: q.map(([k, r]) => (SyO.test(t) ? { n: k.split("\u0001")[0], v: r } : r)) };
}
function SySo(L) {
  const d = r => String((Array.isArray(r) ? r[0] : r && r.d) || "");
  return L.sort((x, y) => (d(x) < d(y) ? -1 : d(x) > d(y) ? 1 : 0));
}
/* exercises: workouts and plans keep the NUMBER of an exercise. The cloud's numbers stay, the exercises added here go after them and this phone's own records get the new numbers (f) */
function SyE(b, m, c) {
  if (!Array.isArray(b) || !Array.isArray(m) || !Array.isArray(c) || m.length < b.length || c.length < b.length) return null;
  const n = b.length,
    L = c.map((x, i) => (i < n && m[i] !== b[i] ? m[i] : x)),
    f = {};
  let ch = 0;
  for (let i = n; i < m.length; i++) {
    let j = L.indexOf(m[i], n);
    j < 0 && (j = L.push(m[i]) - 1);
    j !== i && ((f[i] = j), (ch = 1));
  }
  return { v: JSON.stringify(L), q: [], f: ch ? f : null };
}
const SyI = (f, x) => (x in f ? f[x] : x),
  SyKy = (f, O) => (DvO(O) ? Object.fromEntries(Object.entries(O).map(([k, v]) => [SyI(f, k), v])) : O);
function SyFp(f, L) {
  let c = 0;
  for (const i of Array.isArray(L) ? L : []) DvO(i) && i.x in f && ((i.x = f[i.x]), c++);
  return c;
}
/* a workout (history or running): every place that holds an exercise number */
function SyFw(f, h) {
  const j = JSON.stringify(h);
  for (const z of h.sets || []) Array.isArray(z) && (z[0] = SyI(f, z[0]));
  SyFp(f, h.plan);
  Array.isArray(h.order) && (h.order = h.order.map(x => SyI(f, x)));
  Array.isArray(h.ss) && (h.ss = h.ss.map(g => (Array.isArray(g) ? g.map(x => SyI(f, x)) : g)));
  h.cx != null && (h.cx = SyI(f, h.cx));
  for (const k of ["pu", "pc", "notes"]) h[k] && (h[k] = SyKy(f, h[k]));
  DvO(h.rj) && (h.rj = Object.fromEntries(Object.entries(h.rj).map(([k, v]) => [SyI(f, k), SyI(f, v)])));
  return j !== JSON.stringify(h);
}
/* st = while the app starts: the plans were moved before they were joined, a saved workout only when it has not been sent */
function SyF(f, st) {
  if (!st) {
    let c = 0;
    for (const p of o.plans) c += SyFp(f, p && p.items);
    o.pe && SyFp(f, o.pe.items);
    c && jt();
  }
  for (const h of o.hist) (!st || CqT.has("w_" + h.id)) && SyFw(f, h) && rs(h);
  if (o.act && SyFw(f, o.act)) It();
  o.draft && (o.draft = SyKy(f, o.draft));
  o.openEx != null && (o.openEx = SyI(f, o.openEx));
}
/* records in memory follow the list: the objects stay the same (a send that is still running holds them), an object changed in memory and not saved yet is left alone */
function SyJ(t, O, v, m0) {
  const M = new Map(SyL(t, m0) || []),
    E = new Map((Array.isArray(O) ? O : []).filter(x => DvO(x) && x.id).map(x => [String(x.id), x])),
    X = (zt(v, []) || []).map(x => {
      const e = DvO(x) && x.id && E.get(String(x.id));
      if (!e) return x;
      E.delete(String(x.id));
      if (JSON.stringify(x) === JSON.stringify(M.get(String(x.id)))) return e;
      for (const k in e) delete e[k];
      return Object.assign(e, x);
    });
  for (const [k, e] of E) M.has(k) || X.push(e);
  return X;
}
function SyR(O, v) {
  const X = zt(v, null);
  if (Array.isArray(O)) Array.isArray(X) && O.splice(0, O.length, ...X);
  else if (DvO(X)) {
    for (const k in O) delete O[k];
    Object.assign(O, X);
  }
}
/* key t is now v, it was m0 */
function SyMem(t, v, m0, f) {
  if (v === m0 && !f) return;
  try {
    if (t === "ex") {
      SyR(o.ex, v);
      f && SyF(f);
    } else if (t === "plans") {
      o.plans = SyJ(t, o.plans, v, m0);
      o.plans.forEach(p => DvO(p) && Array.isArray(p.items) && p.items.forEach(x => DvO(x) && Co(x)));
    } else if (t === "cl") o.cl = SyJ(t, o.cl, v, m0);
    else if (t === "idx" || t === "ridx") SyIx(t, v, m0).catch(ErB);
    else if (t === "labs") LB && LbLd && !LB._demo && (LB = SyJ(t, LB, v, m0));
    else if (t === "clab") CLB && CLbLd && SyR(CLB, v);
    else if (t === "meas") yt && !yt._demo && SyR(yt, v);
    else if (t === "cmeas") rt && SyR(rt, v);
    else if (t === "cwell") WL && SyR(WL, v);
    else if (t === "mwell") MWL && SyR(MWL, v);
    else if (t === "foods") Array.isArray(o.foods) && SyR(o.foods, v);
  } catch (e) {
    ErB(e);
  }
  SyA();
}
/* workouts / reports another device added or deleted */
async function SyIx(t, v, m0) {
  const w = t === "idx",
    p = w ? "w_" : "r_",
    K = w ? "hist" : "reps",
    I0 = zt(v, []),
    S = new Set(I0),
    was = new Set(zt(m0, []) || []);
  o[K] = o[K].filter(x => S.has(x.id) || !was.has(x.id));
  let N = I0.filter(i => !o[K].some(x => x.id === i));
  N.forEach(i => SyNl[t].add(i));
  for (let r = 0; r < 2 && N.length; r++) {
    /* the second time: another device may have packed it */
    if (r && !(await CqPm())) break;
    for (let i = 0; i < N.length; i += 40) {
      const P = N.slice(i, i + 40),
        g = await nt.get(P.map(x => p + x)).catch(() => ({}));
      for (const x of P) {
        const u0 = zt(g[p + x], null),
          u = u0 && (w ? DvW(u0, x) : DvR(u0, x));
        if (!u) continue;
        SyNl[t].delete(x);
        o[K].some(z => z.id === x) || o[K].push(u);
      }
    }
    N = N.filter(i => SyNl[t].has(i));
  }
  w ? o.hist.sort((x, z) => z.s - x.s) : o.reps.sort((x, z) => z.at - x.at);
  SyA();
}
/* the screen: not under the fingers of a person who is typing */
function SyA() {
  clearTimeout(SyT);
  SyT = setTimeout(() => {
    const e = document.activeElement;
    if ((e && /^(INPUT|TEXTAREA)$/.test(e.tagName)) || (typeof Ht != "undefined" && Ht)) return SyA();
    A();
  }, 400);
}
/* the cloud still holds what this phone knows: a long value by its header (every write has its own generation) */
function SySame(t, v) {
  if (v.startsWith(Lt)) {
    const h = es(v);
    return !!h.g && h.g === Ie[t] && h.n === Ce[t];
  }
  return !Ce[t] && PlH(v) === (t === "plans" ? PlC : CqB[t]);
}
/* nt.set of such a list: a look at the cloud, then the write */
function SyPre(t) {
  t === "plans" && PlW(t, Promise.resolve(!1));
  /* a running write takes the new value itself; a key never read has nothing to compare with */
  if (xe[t] || !(t in SyTx) || o.demo) return CqW(t);
  if (SyQ[t]) return;
  SyQ[t] = 1;
  $s([t]).then(H => {
    delete SyQ[t];
    if (!(t in Wn)) return;
    if (xe[t]) return CqW(t);
    if (!H) return (SyNo.add(t), CqW(t));
    if (SySame(t, typeof H[t] == "string" ? H[t] : "") || !CqH(t)) return CqW(t);
    CqF.add(t);
    CqL(1);
  });
}
/* the cloud holds c, this phone has an unsent change: → 0 = cannot be joined, 1 = the cloud's text is the result, 2 = the joined list is to be written */
function SyGo(t, c, F) {
  if (!SyK.test(t) || !(t in Wn)) return 0;
  const m0 = String(Wn[t]),
    r = SyM(t, SyB(t), m0, c, F);
  if (!r) return 0;
  r.q.length && CqLq(t, JSON.stringify(r.q));
  SyKeep(t, r.v, c);
  SyMem(t, r.v, m0, r.f);
  return r.v === c ? 1 : 2;
}
/* the phone's copies after a join: v is what the phone has, c what the cloud holds */
function SyKeep(t, v, c) {
  SyTx[t] = c;
  Wn[t] = v;
  CkQ(t);
  if (t === "plans" || t === "cl" || t === "labs")
    try {
      BkS(t, v);
    } catch {}
  if (t === "plans") {
    PlC = PlH(c);
    try {
      v === c
        ? localStorage.removeItem("tb_bk_pt")
        : LsW("tb_bk_pt", JSON.stringify({ u: PjU(), at: Date.now(), h: [PlC], n: PlH(v), b: SyS(t, c) || void 0 }));
    } catch {}
    return;
  }
  CqB[t] = PlH(c);
  CqD(t);
  v === c ? CqT.delete(t) : CqS(t, v);
}
/* the cloud's text c is taken as it is (nothing unsent here, or nothing to join with) */
function SyTk(t, c) {
  if (!SyK.test(t) || !c) return;
  const m0 = t in SyTx && !(t in Wn) ? SyTx[t] : String(Wn[t] ?? "");
  SyTx[t] = c;
  if (t in Wn || t === "plans") Wn[t] = c;
  if (t === "plans" || t === "cl" || t === "labs")
    try {
      BkS(t, c);
    } catch {}
  SyMem(t, c, m0);
}
/* lists another device has changed while nothing waits here: only the first part of each is read, the whole one when it differs */
async function SyRf() {
  const free = t => !CqT.has(t) && !xe[t] && !SyQ[t] && !(t === "plans" && CqH(t)),
    L = Object.keys(SyTx).filter(free);
  if (!se || o.demo || !L.length) return;
  const H = await $s(L);
  if (!H) return;
  const D = L.filter(t => typeof H[t] == "string" && H[t] && free(t) && !SySame(t, H[t])),
    W = {};
  if (!D.length) return;
  /* exercises first: the plans hold their numbers */
  D.sort((x, y) => (y === "ex") - (x === "ex"));
  for (const t of D) W[t] = SyTx[t];
  const R = await CqRd(D);
  if (!R) return;
  await CqOk(R);
  for (const t of D) {
    const c = R[t];
    if (c.bad || c.no || !c.v || !free(t) || SyTx[t] !== W[t] || zt(c.v, null) == null) continue;
    Ce[t] = c.n;
    Ie[t] = c.g;
    t === "plans" ? (PlC = PlH(c.v)) : (CqB[t] = PlH(c.v));
    SyTk(t, c.v);
  }
}
