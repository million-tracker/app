/* 28.12 (owner's list 4): changes instead of copies. Two devices of one coach change one sent workout; the server used to compare copies and guess what was changed. Now the phone itself writes down
   which fields were changed and gives every change a number, /api/mplan/upd gets them beside the pack (api src/coach/pack.js, docs/changes-design.md there):
   - items[].k = the number of an exercise in the workout, it never changes (two of one name, another order, another exercise in its place);
   - bs = "2|<rv>|<date>|<name>|<k>.<exercise>.<first k of its superset>|…" = the version this phone and the server last agreed on, every value a hash (Js);
   - bo = { o: { field: [device, number, value] }, s: { device: its last number }, u: [device, number, workout] } = what was changed after that. Fields: d date, n name, o order, e:<k> exercise, l:<k> superset.
     A field changed again gets a new number, the same change sent again keeps the old one: the server does not apply it twice, and a late request takes nothing back.
     u = the plan was changed before the phone began to write that down (an older version of the app).
   The answer wk = the workouts that are stored with other content than was sent; MbDone puts them into the calendar. */
const MbKre = /^[a-z0-9.]{1,14}$/,
  MbOk = b =>
    typeof b == "string" &&
    b.length <= 1200 &&
    /^2\|\d{1,10}(\|[a-z0-9]{1,7}){2}(\|[a-z0-9.]{1,14}:[a-z0-9]{1,7}(:[a-z0-9.]{1,14})?){0,20}$/.test(b),
  /* bs of 28.12 · 15:42: exercises by the hash of the name */ MbO1 = b =>
    typeof b == "string" && b.length <= 600 && /^\d{1,10}(\|[a-z0-9]{1,7}){2}(\|[a-z0-9]{1,7}\.[a-z0-9]{1,7}\+?){0,20}$/.test(b),
  MbQk = q => Array.isArray(q) && /^[a-z0-9]{2,8}$/.test(q[0]) && Number.isSafeInteger(q[1]) && q[1] > 0,
  MbOb = b =>
    DvO(b) &&
    DvO(b.o) &&
    DvO(b.s) &&
    Object.values(b.o).every(MbQk) &&
    Object.entries(b.s).every(MbQk) &&
    (b.u === void 0 || MbQk(b.u)) &&
    (b.k === void 0 || (Array.isArray(b.k) && b.k.every(k => typeof k == "string" && MbKre.test(k))));
/* the next number of this device: [device, number]; the clock, so that a lost record never gives a number twice */
let MbM = "";
/* where the server puts new exercises: each goes after the one it stands after here; → what the order K becomes when only the exercises are sent, without the order */
function MbOr(P, K) {
  const L = [...P];
  let at = -1;
  for (const k of K) {
    const j = L.indexOf(k);
    j >= 0 ? (at = j) : L.splice(++at, 0, k);
  }
  return L.filter(k => K.includes(k)).join();
}
function MbQ() {
  let v = MbM;
  try {
    v = localStorage.getItem("tb_mbd") || v;
  } catch {}
  let [d, n] = String(v).split(".");
  /^[a-z0-9]{6}$/.test(d) || (d = MbRnd());
  n = Math.max((+n || 0) + 1, Date.now());
  MbM = d + "." + n;
  try {
    localStorage.setItem("tb_mbd", MbM);
  } catch {}
  return [d, n];
}
const MbRnd = () => (Math.random().toString(36).slice(2) + "000000").slice(0, 6),
  /* numbers from the names, for a workout that has none yet: the same on every device and on the server */ MbKn = L => {
    const S = new Set();
    return L.map(e => {
      const n = "n" + Js(String(e));
      let x = n;
      for (let i = 1; S.has(x); i++) x = n + "." + i;
      return (S.add(x), x);
    });
  },
  MbNm = p => p.items.map(e => o.ex[e.x] || "?"),
  /* the numbers of the exercises of a plan for its text, or none */ MbKs = p => {
    if (!p.items.some(e => e.k)) return;
    const S = new Set();
    for (const e of p.items) {
      (e.k && MbKre.test(e.k) && !S.has(e.k)) || (e.k = "k" + MbRnd());
      S.add(e.k);
    }
    return p.items.map(e => e.k);
  },
  /* the first exercise of the superset of each one, "" = none */ MbHd = (w, K) => {
    let h = "";
    return w.i.map((e, j) => (j && e[3] === 1 ? h : ((h = K[j]), "")));
  },
  /* the exercises of a plan are replaced by those of another one (the whole week after one plan): its own numbers stay */ MbKe = (
    A,
    L,
  ) => {
    const F = A.slice();
    return L.map(e => {
      const j = F.findIndex(a => a.x === e.x && a.k),
        { k, ...r } = e;
      return j < 0 ? r : { ...r, k: F.splice(j, 1)[0].k };
    });
  },
  MbEh = (w, j) => Js(JSON.stringify([w.i[j][0], w.i[j][1], w.i[j][2] || "", (w.lb || []).includes(j) ? 1 : 0])),
  MbT = w => JSON.stringify([w.d, w.n, w.i, w.lb || []]),
  MbH = w => Js(MbT(w)); /* rvh, as in Wi */
function MbP(b) {
  const [, rv, d, n, ...L] = b.split("|"),
    E = new Map();
  for (const y of L) {
    const [k, h, l] = y.split(":");
    E.set(k, { h, l: l || "" });
  }
  return { rv: +rv, d, n, E };
}
/* this phone and the server have the same version now */
function MbSt(p, rv) {
  const w = Wi0(p);
  p.items.some(e => e.k) || MbKn(MbNm(p)).forEach((k, j) => (p.items[j].k = k));
  const K = MbKs(p),
    H = MbHd(w, K),
    b = [2, rv, Js(String(w.d)), Js(String(w.n || "")), ...K.map((k, j) => k + ":" + MbEh(w, j) + (H[j] ? ":" + H[j] : ""))].join("|");
  (MbOk(b) ? (p.bs = b) : delete p.bs, delete p.bo);
}
/* bs of 28.12 · 15:42 in the new form */
function MbUp(p) {
  const [rv, d, n, ...L] = p.bs.split("|"),
    S = new Set();
  let h = "";
  p.bs = [
    2,
    rv,
    d,
    n,
    ...L.map((y, j) => {
      const [m, e] = y.replace("+", "").split("."),
        on = j && y.endsWith("+");
      let k = "n" + m;
      for (let i = 1; S.has(k); i++) k = "n" + m + "." + i;
      S.add(k);
      on || (h = k);
      return k + ":" + e + (on ? ":" + h : "");
    }),
  ].join("|");
}
/* the date came from the server: it is not a change of this phone */
function MbDt(p) {
  if (!MbOk(p.bs)) return;
  const L = p.bs.split("|");
  L[2] = Js(String(p.date));
  p.bs = L.join("|");
  p.bo && delete p.bo.o.d;
}
/* writes down what was changed in a sent plan since the last time */
function MbC(p) {
  const B = MbP(p.bs),
    w = Wi0(p),
    O = p.bo ? p.bo.o : {},
    N = {};
  /* an exercise without a number, or with one of another workout (the week changed after the pattern of one plan): by its name */ {
    const U = new Set(p.items.map(e => e.k)),
      F = new Map();
    for (const k of B.E.keys()) U.has(k) || F.set(k.split(".")[0], [...(F.get(k.split(".")[0]) || []), k]);
    for (const e of p.items)
      if (!e.k || (!B.E.has(e.k) && !O["e:" + e.k])) {
        const f = F.get(MbKn([o.ex[e.x] || "?"])[0]);
        f && f.length ? (e.k = f.shift()) : e.k || (e.k = "k" + MbRnd());
      }
  }
  const K = MbKs(p),
    H = MbHd(w, K);
  let q = null,
    c = 0;
  const put = (f, was, now) => {
    const v = O[f] ? O[f][2] : was;
    v !== now ? ((q = q || MbQ()), (N[f] = [...q, now]), c++) : O[f] && (N[f] = O[f]);
  };
  put("d", B.d, Js(String(w.d)));
  put("n", B.n, Js(String(w.n || "")));
  K.forEach((k, j) => {
    const b = B.E.get(k);
    put("e:" + k, b ? b.h : "", MbEh(w, j));
    put("l:" + k, b ? b.l : "", H[j]);
  });
  for (const k of new Set([...B.E.keys(), ...Object.keys(O).flatMap(f => (f.startsWith("e:") ? [f.slice(2)] : []))]))
    K.includes(k) || put("e:" + k, B.E.has(k) ? B.E.get(k).h : "", "");
  {
    /* also an exercise added a moment ago and moved after that: the server may have it in the older place (bo.k = the order written down last) */ const k =
        K.join(),
      P = [[...B.E.keys()], ...(p.bo && p.bo.k ? [p.bo.k] : [])];
    (O.o ? O.o[2] !== k : P.some(x => MbOr(x, K) !== k)) ? ((q = q || MbQ()), (N.o = [...q, k]), c++) : O.o && (N.o = O.o);
  }
  if (c || Object.keys(N).length !== Object.keys(O).length)
    p.bo = { ...(p.bo || {}), o: N, s: { ...((p.bo && p.bo.s) || {}), ...(q ? { [q[0]]: q[1] } : {}) }, k: K };
}
/* one plan before it is saved or sent */
function MbI1(p) {
  if (p.bs && MbO1(p.bs)) MbUp(p);
  if (p.bs) return MbC(p);
  if (!p.sent || !p.items.length) return;
  const w = Wi0(p),
    h = MbH(w);
  if (!p.chg) p.rv > 0 && p.rvh === h && MbSt(p, p.rv);
  else if (!p.bo || !p.bo.u || p.bo.u[2] !== h) {
    const q = MbQ();
    /* r = the rv this phone sent last, known while the change has not been packed yet */ const r =
      p.rvh !== h && p.rv > 0 ? p.rv : p.bo && p.bo.r;
    p.bo = { o: {}, s: { ...((p.bo && p.bo.s) || {}), [q[0]]: q[1] }, u: [...q, h], ...(r > 0 ? { r } : {}) };
  }
}
/* from jt, before every save; a done or an old one does not need it */
function MbI() {
  const old = q(dt(new Date(), -60)); /* as ChgR: older ones are not sent */
  for (const p of o.plans) {
    if (p.done || p.st === "done" || p.date < old) (p.bs && delete p.bs, p.bo && delete p.bo);
    else p.who != null && Array.isArray(p.items) && LkA(p).length && MbI1(p);
  }
}
/* a workout for /api/mplan/upd; B = the changes of this request, X.S = what was sent, by plan id (x = its links got different texts: it was changed between two of them) */
function MbW(p, X, B) {
  MbI1(p);
  const w = Wi(p),
    t = MbT(w),
    s = X.S[p.id],
    b = p.bo || { o: {}, s: {} };
  X.S[p.id] = { rv: w.rv, t, w, x: !!s && (s.x || s.t !== t) };
  B[p.id] = {
    o: Object.fromEntries(Object.entries(b.o).map(([f, v]) => [f, v.slice(0, 2)])),
    s: b.s,
    ...(b.u ? { u: b.u.slice(0, 2) } : {}),
    ...(p.bs ? { r: MbP(p.bs).rv } : b.r > 0 ? { r: b.r } : {}),
  };
  return w;
}
const MbN = () => ({ S: {}, R: {}, L: {} }),
  /* the server's answer to one link; B = the changes sent to it, X.L = what each link has now (none = what was sent) */ MbA = (
    s,
    X,
    B,
  ) => {
    const G = {};
    for (const r of s && Array.isArray(s.wk) ? s.wk : []) {
      const x = r && X.S[r.id] && Ro(Object.assign({}, r, { c: "" }));
      if (!x || !x.i.length || !(x.rv > 0)) continue;
      x.k = Array.isArray(r.k) && r.k.length === x.i.length && r.k.every(k => MbKre.test(k)) ? r.k : MbKn(x.i.map(e => e[0]));
      G[r.id] = x;
      /* several links: the one with more changes of the other device, then the newest */ const f = X.S[r.id].w,
        J = JSON.stringify,
        fi = f.i.map(e => J(e));
      x.nw =
        (x.d !== f.d) +
        (x.n !== f.n) +
        (J(r.lb || []) !== J(f.lb || [])) +
        r.i.filter(e => !fi.includes(J(e))).length +
        Math.max(0, fi.length - r.i.length);
      const R = X.R[r.id];
      (R && (R.nw > x.nw || (R.nw === x.nw && R.rv >= x.rv))) || (X.R[r.id] = x);
    }
    for (const id in B) (X.L[id] = X.L[id] || []).push(G[id]);
  },
  /* the plan was changed again while its older text was on the way */ MbCh = (p, X) =>
    !!X.S[p.id] && (X.S[p.id].x || MbT(Wi0(p)) !== X.S[p.id].t);
/* the content of a plan; a version of the server put into it */
const MbV = p => JSON.parse(JSON.stringify({ date: p.date, name: p.name, items: p.items }));
function MbPut(p, r) {
  Object.assign(p, { date: r.d, name: r.n, items: tc(r).map((e, j) => ({ ...e, k: r.k[j] })), rv: r.rv });
  p.rvh = MbH(Wi0(p));
  return p;
}
/* after all links: all(p) = every link of the plan has taken what was sent; until then the changes and their numbers stay, the retry sends them again */
function MbDone(X, all) {
  let n = 0;
  for (const id in X.S) {
    const p = o.plans.find(x => x.id === id),
      r = X.R[id];
    if (!p || p.who == null || !all(p) || MbCh(p, X)) continue;
    if (r && !p.done && p.st !== "done" && !(o.act && o.act.pid === id)) {
      p.date !== r.d && (delete p.cmf, JPl(p) && p.pg.d && (p.pg.d = r.d));
      const t0 = MbV(p);
      MbPut(p, r);
      n++;
      MbSt(p, r.rv);
      /* the links have different versions now (a change of the other device had reached only one of them): the difference goes to all links once more, as new changes */ for (const v of X
        .L[id] || []) {
        const x = v ? MbPut({ ...p }, v) : { ...p, ...t0 };
        if (MbT(Wi0(x)) === MbT(Wi0(p))) continue;
        (MbSt(x, r.rv), Object.assign(x, MbV(p)));
        if (!x.bs) continue;
        MbC(x);
        x.bo &&
          ((p.bo = { o: { ...((p.bo && p.bo.o) || {}), ...x.bo.o }, s: { ...((p.bo && p.bo.s) || {}), ...x.bo.s }, k: x.bo.k }),
          (p.chg = Date.now()));
      }
      continue;
    }
    MbSt(p, r ? r.rv : X.S[id].rv);
  }
  n && (He(), o.plans.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)));
  return n;
}
/* numbers of the deletions, so that a deletion sent again does not delete a workout that the other device has put back: tb_pdq {id: [device, number]} */
const MbDg = () => {
    try {
      const T = JSON.parse(localStorage.getItem("tb_pdq") || "{}");
      return DvO(T) ? T : {};
    } catch {
      return {};
    }
  },
  MbDa = L => {
    const T = MbDg(),
      q = MbQ();
    for (const id of L) (delete T[id], (T[id] = q));
    const K = Object.keys(T);
    K.length > 600 && K.slice(0, K.length - 600).forEach(k => delete T[k]);
    try {
      localStorage.setItem("tb_pdq", JSON.stringify(T));
    } catch {}
  },
  /* only deletions that were given a number on this phone: a number made later for an old one would delete a workout that has come back (28.12); the server ignores a repeated deletion without a number */ MbDl =
    L => {
      const T = MbDg();
      return Object.fromEntries((L || []).filter(id => MbQk(T[id])).map(id => [id, T[id]]));
    };
