/* ===== Data check on load (owner 17.12, rebuild step 1; shapes: docs/zones/data.md) =====
   Every list is checked before the first render and again when it is saved (jt/an/An: links, snapshot, inbox, nc all save through them).
   A record that can be repaired without guessing is repaired in place; anything else is MOVED to the quarantine tb_quar
   (localStorage + CloudStorage key "quar", 30 days, part of «Вивантажити мої дані»), never dropped silently.
   Correct records are never touched. What was repaired goes to the phone error report (/api/err) as counters only: entity.field.action=N. */
const DvL = {},
  DvQD = 30 * 864e5;
let DvT = 0,
  DvQ = null,
  DvQT = 0,
  DvZ = 0;
const DvO = x => !!x && typeof x == "object" && !Array.isArray(x),
  DvNs = v => typeof v == "string" && v.trim() !== "" && isFinite(+v);
function DvN(k) {
  DvL[k] = (DvL[k] || 0) + 1;
  clearTimeout(DvT);
  DvT = setTimeout(DvF, 4e3);
}
function DvF() {
  const L = Object.keys(DvL)
      .sort()
      .map(k => k + "=" + DvL[k]),
    M = [];
  for (const k in DvL) delete DvL[k];
  let m = "";
  for (const x of L) (m + " " + x).length > 170 ? (M.push(m), (m = x)) : (m = m ? m + " " + x : x);
  m && M.push(m);
  M.slice(0, 4).forEach((m, i) => {
    try {
      ErR("data-fix " + m, "dv" + i);
    } catch {}
  });
}
const DvS1 = new Set(),
  DvN1 = k => {
    DvS1.has(k) || (DvS1.add(k), DvN(k));
  };
/* safe helpers report a bad argument once per kind (no data, only its type and the caller line) */
function DvBad(f, v) {
  if (DvZ > 20) return;
  DvZ++;
  try {
    ErR("safe " + f + "(" + (v === null ? "null" : Array.isArray(v) ? "array" : typeof v) + ")", new Error().stack);
  } catch {}
}
function DvH(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
function DvQL(c) {
  if (!DvQ) {
    let L = null;
    try {
      L = JSON.parse(localStorage.getItem("tb_quar") || "null");
    } catch {}
    /* a damaged entry (null, a string) must not stop the start (24.12) */
    DvQ = (Array.isArray(L) ? L : []).filter(DvO);
  }
  let w = DvQ.reduce((n, x) => n + DvQK(x), 0);
  if (c) {
    const C = zt(c, null);
    if (Array.isArray(C)) for (const x of C) DvO(x) && (DvQK(x) && (w = 1), x.h) && !DvQ.some(y => y.h === x.h) && (DvQ.push(x), (w = 1));
  }
  const t = Date.now(),
    n = DvQ.length;
  DvQ = DvQ.filter(x => DvO(x) && t - (+x.at || 0) < DvQD);
  (w || n !== DvQ.length) && DvQS();
  return DvQ;
}
function DvQS() {
  const j = JSON.stringify(DvQ || []);
  try {
    LsW("tb_quar", j);
  } catch {}
  clearTimeout(DvQT);
  DvQT = setTimeout(() => {
    try {
      DvQ && DvQ.length ? nt.set("quar", j) : nt.del("quar");
    } catch {}
  }, 800);
}
/* a client's access token (and its mark) and the key of the booking link (bk.k) are never kept in the quarantine: in a record, in a list, in a text with a hole (24.12, one place for every way in) */
function DvSh(d) {
  if (typeof d == "string")
    return d
      .replace(/(\\*)"shl?\1":\s*(?:\1"(?:[^"\\]|\\(?!"))*(?:\1"|$)|[\w.-]*)\s*,?/g, "")
      .replace(/,(\s*[}\]])/g, "$1")
      .replace(/(\\*"bk\\*":\s*\{[^{}]*?\\*"k\\*":\s*\\*")[^"\\]+/g, "$1•");
  if (Array.isArray(d)) return d.map(DvSh);
  if (!DvO(d)) return d;
  const r = {};
  for (const k in d) k === "sh" || k === "shl" || (r[k] = k === "bk" && DvO(d[k]) && d[k].k ? { ...d[k], k: "•" } : DvSh(d[k]));
  return r;
}
/* an entry kept before: → 1 = the token was taken out */
function DvQK(x) {
  if (x.k !== "cl" || !/\\*"shl?\\*":/.test(JSON.stringify(x.d ?? null))) return 0;
  x.d = DvSh(x.d);
  x.h = DvH("cl|" + JSON.stringify(x.d));
  return 1;
}
/* k = entity, w = field that is wrong, d = the record as it was */
function DvQA(k, w, d) {
  k === "cl" && (d = DvSh(d));
  const L = DvQL(),
    j = JSON.stringify(d === void 0 ? null : d),
    h = DvH(k + "|" + j);
  L.some(x => x.h === h) ||
    (L.push({ k, w, at: Date.now(), h, d: d === void 0 ? null : d }), L.length > 300 && L.splice(0, L.length - 300), DvQS());
  DvN(k + "." + w + ".quar");
}
const DvQn = () => {
  try {
    return DvQL().length;
  } catch {
    return 0;
  }
};
/* a date: "YYYY-MM-DD" stays; "YYYY-M-D" gets its zeros; an ISO date-time or a millisecond time becomes its day; anything else, also a day no calendar has (31 February), = null */
function DvDt(v) {
  if (typeof v == "string") {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v) || /^(\d{4})-(\d{2})-(\d{2})T/.exec(v);
    if (!m || +m[1] < 1900) return null;
    const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
    return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3] ? d.toISOString().slice(0, 10) : null;
  }
  if (typeof v == "number" && v > 1e12 && v < 4e12) return q(new Date(v));
  return null;
}
/* the day a done plan was trained: its workout in the history, else its report */
function DvDn(id) {
  if (!id) return null;
  const h = (o.hist || []).find(x => x && x.id === id);
  if (h && +h.s > 0) return q(new Date(+h.s));
  const r = (o.reps || []).find(x => x && x.id === id);
  return r ? DvDt(r.d) : null;
}
function DvNum(a, w) {
  let c = 0;
  for (let i = 0; i < a.length; i++) DvNs(a[i]) && ((a[i] = +a[i]), c++);
  c && DvN(w);
  return c;
}
/* two different plans with one id (24.12): the one that was sent / has a link keeps it (reports, links and the running workout point to it), else the first; the other gets an id made of its own content, the same on every device */
function DvPd(s, p, S) {
  const L = x => !!(x.sent || x.sid || x.wsid || x.cpid || x.pg || x.pgk),
    x = !L(s) && L(p) ? s : p,
    y = x === s ? p : s,
    id = p.id;
  let n = "p" + DvH(id + "|" + JSON.stringify(x));
  while (S.has(n)) n += "x";
  /* one workout of a server program belongs to one plan */
  for (const f of ["pg", "pgk"])
    DvO(x[f]) && DvO(y[f]) && x[f].i === y[f].i && x[f].w === y[f].w && (DvQA("plans." + f, "dup", { pid: n, v: x[f] }), delete x[f]);
  x.id = n;
  S.set(n, x);
  S.set(id, y);
  DvN1("plans.id.dup");
}
/* delete ONE plan by its id */
function PlX(id) {
  const i = o.plans.findIndex(p => p && p.id === id);
  i >= 0 && (o.plans = o.plans.filter((p, j) => j !== i));
}
/* plans (o.plans, key "plans"): in place; returns the number of changes */
function DvPl(L) {
  if (!Array.isArray(L)) return 0;
  let c = 0;
  const S = new Map();
  for (let i = 0; i < L.length; i++) {
    const p = L[i];
    let b = "";
    if (!DvO(p)) b = "rec";
    else {
      if (typeof p.id == "number") ((p.id = String(p.id)), DvN("plans.id.fix"), c++);
      else if (typeof p.id != "string" || !p.id)
        ((p.id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), DvN("plans.id.fix"), c++);
      if (typeof p.date != "string" || DvDt(p.date) !== p.date) {
        const d = DvDt(p.date) || DvDn(p.done);
        d ? ((p.date = d), DvN("plans.date.fix"), c++) : (b = "date");
      }
      if (!b && !Array.isArray(p.items)) b = "items";
      if (!b) {
        for (let j = 0; j < p.items.length; j++) {
          const x = p.items[j];
          DvO(x) && DvNs(x.x) && ((x.x = +x.x), DvN("plans.item.fix"), c++);
          if (!DvO(x) || !(Number.isInteger(x.x) && x.x >= 0)) {
            DvQA("plans.item", "x", { pid: p.id, i: j, v: x });
            p.items.splice(j--, 1);
            c++;
            continue;
          }
          Co(x);
          x.k !== void 0 && !(typeof x.k == "string" && MbKre.test(x.k)) && (delete x.k, DvN("plans.item.fix"), c++);
          if (!Array.isArray(x.s)) continue;
          for (let r = 0; r < x.s.length; r++) {
            const z = x.s[r];
            if (!Array.isArray(z)) {
              DvQA("plans.set", "row", { pid: p.id, v: z });
              x.s.splice(r--, 1);
              c++;
              continue;
            }
            c += DvNum(z, "plans.set.fix");
          }
        }
        p.name != null && typeof p.name != "string"
          ? ((p.name = String(p.name)), DvN("plans.name.fix"), c++)
          : p.name == null && ((p.name = ""), DvN("plans.name.fix"), c++);
        typeof p.who == "number" && ((p.who = String(p.who)), DvN("plans.who.fix"), c++);
        /* 19.12 step 3 part 2: link to the server program (JPok); numeric string version → number; any other wrong shape → field to the quarantine (the next send makes a new program) */ if (
          p.pg !== void 0
        ) {
          DvO(p.pg) && DvNs(p.pg.v) && ((p.pg.v = +p.pg.v), DvN("plans.pg.fix"), c++);
          /* 22.12: a broken agreed date alone does not cost the link, JPr fills it in again */
          DvO(p.pg) && p.pg.d != null && DvDt(p.pg.d) !== p.pg.d && (delete p.pg.d, DvN("plans.pg.fix"), c++);
          JPok(p.pg) || (DvQA("plans.pg", "pg", { pid: p.id, v: p.pg }), delete p.pg, c++);
        }
        /* 28.12: the version agreed with the server (plan-base.js); a broken one alone goes, MbI makes a new one */ p.bs !== void 0 &&
          !MbOk(p.bs) &&
          !MbO1(p.bs) &&
          (delete p.bs, DvN("plans.bs.fix"), c++);
        /* the changes not agreed yet: a broken record alone goes, the whole workout is sent as changed */ p.bo !== void 0 &&
          !MbOb(p.bo) &&
          (delete p.bo, DvN("plans.bo.fix"), c++);
        /* 20.12 step 3 part 3: link of a client copy to the server program (JKok); numeric strings → numbers; any other wrong shape or a plan with who → field to the quarantine (the old way goes on) */ if (
          p.pgk !== void 0
        ) {
          DvO(p.pgk) && ["v", "dv", "bv", "t"].forEach(f => DvNs(p.pgk[f]) && ((p.pgk[f] = +p.pgk[f]), DvN("plans.pgk.fix"), c++));
          JKok(p) || (DvQA("plans.pgk", "pgk", { pid: p.id, v: p.pgk }), delete p.pgk, c++);
        }
        const s = S.get(p.id);
        if (s) {
          if (JSON.stringify(s) === JSON.stringify(p)) b = "dup";
          else (DvPd(s, p, S), c++);
        } else S.set(p.id, p);
      }
    }
    b && (DvQA("plans", b, p), L.splice(i--, 1), c++);
  }
  return c;
}
/* one workout of the history (key w_<k>): repaired in place; null = moved to the quarantine */
function DvW(u, k) {
  const Q = w => (DvQA("hist", w, u), nt.del("w_" + k), (DvW.q = 1), null);
  if (!DvO(u)) return Q("rec");
  let c = 0;
  u.id == null && ((u.id = k), DvN("hist.id.fix"), c++);
  if (!(typeof u.s == "number" && u.s > 0)) {
    const s = DvNs(u.s) ? +u.s : typeof u.s == "string" ? Date.parse(u.s) : NaN;
    if (s > 0) ((u.s = s), DvN("hist.s.fix"), c++);
    else return Q("s");
  }
  if (u.sets != null) {
    if (!Array.isArray(u.sets)) return Q("sets");
    for (let r = 0; r < u.sets.length; r++) {
      const z = u.sets[r];
      if (!Array.isArray(z)) {
        DvQA("hist.set", "row", { id: u.id, v: z });
        u.sets.splice(r--, 1);
        c++;
        continue;
      }
      c += DvNum(z, "hist.set.fix");
    }
  }
  c && nt.set("w_" + k, JSON.stringify(u));
  return u;
}
/* one report (key r_<k>) */
function DvR(u, k) {
  const Q = w => (DvQA("reps", w, u), nt.del("r_" + k), (DvR.q = 1), null);
  if (!DvO(u)) return Q("rec");
  let c = 0;
  u.id == null && ((u.id = k), DvN("reps.id.fix"), c++);
  if (!Array.isArray(u.e)) return Q("e");
  typeof u.c == "number" && ((u.c = String(u.c)), DvN("reps.c.fix"), c++);
  if (typeof u.c != "string" || !u.c.trim()) return Q("c");
  if (typeof u.d != "string" || DvDt(u.d) !== u.d) {
    const d = DvDt(u.d) || DvDt(+u.at || u.at);
    if (!d) return Q("d");
    ((u.d = d), DvN("reps.d.fix"), c++);
  }
  if (!(typeof u.at == "number" && u.at > 0)) ((u.at = DvNs(u.at) ? +u.at : z(u.d).getTime() + 432e5), DvN("reps.at.fix"), c++);
  for (let r = 0; r < u.e.length; r++) {
    const x = u.e[r];
    Array.isArray(x) && typeof x[0] == "number" && ((x[0] = String(x[0])), c++);
    if (!Array.isArray(x) || typeof x[0] != "string" || (x[1] != null && !Array.isArray(x[1]))) {
      DvQA("reps.row", "row", { id: u.id, v: x });
      u.e.splice(r--, 1);
      c++;
    }
  }
  c && nt.set("r_" + k, JSON.stringify(u));
  return u;
}
/* reports kept by An (link / snapshot / inbox): the same rule; false = moved to the quarantine and out of o.reps */
function DvR1(t) {
  if (!DvO(t)) return !1;
  const k = t.id == null ? "r" + Date.now().toString(36) : String(t.id),
    u = DvR(t, k);
  if (u) return !0;
  o.reps = (o.reps || []).filter(x => x !== t);
  try {
    Gs();
  } catch {}
  return !1;
}
/* clients (o.cl, key "cl") */
function DvCl(L) {
  if (!Array.isArray(L)) return 0;
  let c = 0;
  const S = new Set();
  for (let i = 0; i < L.length; i++) {
    const x = L[i];
    if (DvO(x) && typeof x.n == "number") ((x.n = String(x.n)), DvN("cl.n.fix"), c++);
    if (!DvO(x) || typeof x.n != "string" || !x.n.trim()) {
      DvQA("cl", DvO(x) ? "n" : "rec", x);
      L.splice(i--, 1);
      c++;
      continue;
    }
    x.bk !== undefined && !ZapV0(x.bk) && (DvQA("cl", "bk", { id: x.id, bk: x.bk }), delete x.bk, c++);
    const k = x.n.trim().toLowerCase();
    S.has(k) ? DvN1("cl.n.dup") : S.add(k);
  }
  return c;
}
/* active workout (o.act, key "act" + tb_actm) */
function DvAct(t) {
  if (t == null) return null;
  const Q = w => {
    DvQA("act", w, t);
    try {
      localStorage.removeItem("tb_actm");
    } catch {}
    nt.del("act");
    return null;
  };
  if (!DvO(t)) return Q("rec");
  let c = 0;
  if (t.sets == null) ((t.sets = []), DvN("act.sets.fix"), c++);
  else if (!Array.isArray(t.sets)) return Q("sets");
  for (let r = 0; r < t.sets.length; r++) {
    const z = t.sets[r];
    if (!Array.isArray(z)) {
      DvQA("act.set", "row", { v: z });
      t.sets.splice(r--, 1);
      c++;
      continue;
    }
    c += DvNum(z, "act.set.fix");
  }
  if (t.plan != null) {
    if (!Array.isArray(t.plan)) (DvQA("act.plan", "plan", t.plan), delete t.plan, c++);
    else
      for (let j = 0; j < t.plan.length; j++) {
        const x = t.plan[j];
        DvO(x) && DvNs(x.x) && ((x.x = +x.x), c++);
        if (!DvO(x) || !(Number.isInteger(x.x) && x.x >= 0)) {
          DvQA("act.plan", "x", { v: x });
          t.plan.splice(j--, 1);
          c++;
        } else Co(x);
      }
  }
  if (!Array.isArray(t.order)) {
    const s = [];
    for (const z of t.sets) Number.isInteger(z[0]) && !s.includes(z[0]) && s.push(z[0]);
    for (const x of t.plan || []) s.includes(x.x) || s.push(x.x);
    ((t.order = s), DvN("act.order.fix"), c++);
  }
  t.id == null && ((t.id = "w" + Date.now().toString(36)), DvN("act.id.fix"), c++);
  if (c) {
    const j = JSON.stringify(t);
    nt.set("act", j);
    try {
      LsW("tb_actm", j);
    } catch {}
  }
  return t;
}
/* the weight and the inputs kept with the own target (mpm_me.cw, 02.01.2027): a broken one → quarantine, then it is made again as for an old target */
function DvCw(m) {
  const c = m && m.cw;
  if (c === void 0) return;
  const n = (v, x, y) => typeof v == "number" && v >= x && v <= y,
    i = DvO(c) ? c.i : null,
    ok =
      DvO(c) &&
      (c.m === 1 ||
        (n(c.w, 30, 300) &&
          n(c.at, 1, 1 / 0) &&
          Array.isArray(c.t) &&
          c.t.length === 4 &&
          c.t.every(x => n(x, 0, 1e5)) &&
          (c.s === void 0 || n(c.s, 30, 300)) &&
          (i === void 0 ||
            (DvO(i) &&
              /^[mf]$/.test(i.sex) &&
              PrV("age", i.age) != null &&
              PrV("h", i.h) != null &&
              +i.steps > 0 &&
              /^(loss|dry|recomp|keep|mass)$/.test(i.goal) &&
              (i.pace === void 0 || PcL.includes(i.pace)) &&
              ["act", "int", "tr"].every(k => i[k] === void 0 || (+i[k] >= 0 && +i[k] <= 7))))));
  ok || (DvQA("menu.cw", "cw", { id: m.id, v: c }), delete m.cw, eo(m));
}
/* menus and food diary (after Mu): menu days, meals, product rows; today's eaten list; own foods */
function DvFood() {
  DvCw(o.mp.me);
  const T = mt();
  if (o.eat != null && !Array.isArray(o.eat))
    (DvQA("eat", "rec", { d: T, v: o.eat }), (o.eat = []), (o.eatD[T] = o.eat), nt.set("eat_" + T, "[]"));
  if (!Array.isArray(o.foods)) (DvQA("foods", "rec", o.foods), (o.foods = []), nt.set("foods", "[]"));
  for (const m of [o.mp.me, ...o.mp.list]) {
    if (!m) continue;
    Array.isArray(m.d) || (m.d = []);
    for (let e = 0; e < 7; e++) {
      let D = m.d[e],
        c = 0;
      if (D == null) D = m.d[e] = [];
      if (!Array.isArray(D)) {
        DvQA("menu.day", "day", { id: m.id, day: e, v: D });
        m.d[e] = [];
        nt.set("mpd_" + m.id + "_" + e, "[]");
        continue;
      }
      for (let j = 0; j < D.length; j++) {
        const x = D[j];
        if (DvO(x) && x.i == null) ((x.i = []), c++);
        if (!DvO(x) || !Array.isArray(x.i)) {
          DvQA("menu.meal", "i", { id: m.id, day: e, v: x });
          D.splice(j--, 1);
          c++;
          continue;
        }
        for (let r = 0; r < x.i.length; r++)
          Array.isArray(x.i[r]) || (DvQA("menu.item", "row", { id: m.id, day: e, v: x.i[r] }), x.i.splice(r--, 1), c++);
      }
      c && (DvN("menu.day.fix"), nt.set("mpd_" + m.id + "_" + e, JSON.stringify(D)));
    }
  }
}
/* measurements: own (meas) = rows [date, …values]; coach (cmeas) = {client: rows} */
function DvMr(L, k) {
  let c = 0;
  for (let i = 0; i < L.length; i++) {
    const r = L[i];
    const d = Array.isArray(r) && typeof r[0] == "string" ? DvDt(r[0]) || DvDt(r[0].slice(0, 10)) : null;
    if (!d) {
      DvQA(k, "row", r);
      L.splice(i--, 1);
      c++;
      continue;
    }
    d !== r[0].slice(0, 10) && ((r[0] = d), c++);
    for (let j = 1; j < r.length; j++) DvNs(r[j]) && ((r[j] = +r[j]), c++);
  }
  return c;
}
function DvMs(L) {
  if (L == null) return [];
  if (!Array.isArray(L)) {
    DvQA("meas", "rec", L);
    nt.set("meas", "[]");
    return [];
  }
  DvMr(L, "meas") && (DvN("meas.row.fix"), nt.set("meas", JSON.stringify(L)));
  return L;
}
function DvCm(R) {
  if (R == null) return {};
  if (!DvO(R)) {
    DvQA("cmeas", "rec", R);
    nt.set("cmeas", "{}");
    return {};
  }
  let c = 0;
  for (const n of Object.keys(R)) {
    if (!Array.isArray(R[n])) {
      DvQA("cmeas", "client", { n, v: R[n] });
      delete R[n];
      c++;
      continue;
    }
    c += DvMr(R[n], "cmeas");
  }
  c && (DvN("cmeas.row.fix"), nt.set("cmeas", JSON.stringify(R)));
  return R;
}
/* lab studies (labs = list; clab = {client: list}); returns the number of changes, the caller saves */
function DvLb(L, k) {
  if (!Array.isArray(L)) return 0;
  let c = 0;
  for (let i = 0; i < L.length; i++) {
    const x = L[i];
    if (!DvO(x) || typeof x.d != "string" || !Array.isArray(x.it)) {
      DvQA(k, DvO(x) ? (typeof x.d != "string" ? "d" : "it") : "rec", x);
      L.splice(i--, 1);
      c++;
      continue;
    }
    for (let r = 0; r < x.it.length; r++)
      Array.isArray(x.it[r]) || (DvQA(k + ".row", "row", { id: x.id, v: x.it[r] }), x.it.splice(r--, 1), c++);
  }
  return c;
}
function DvCLb(C) {
  let c = 0;
  for (const n of Object.keys(C)) {
    if (!Array.isArray(C[n])) {
      DvQA("clab", "client", { n, v: C[n] });
      delete C[n];
      c++;
      continue;
    }
    c += DvLb(C[n], "clab");
  }
  return c;
}
/* generator profiles (localStorage tb_gen = own, tb_genp = {key: profile}) */
function DvGen() {
  const F = ["wd"];
  const ok = (g, k) => {
    let c = 0;
    for (const f of F) g[f] != null && !Array.isArray(g[f]) && (DvQA(k, f, { f, v: g[f] }), delete g[f], c++);
    return c;
  };
  try {
    const s = localStorage.getItem("tb_gen");
    if (s) {
      let g = null;
      try {
        g = JSON.parse(s);
      } catch {}
      if (!DvO(g)) (DvQA("gen", "rec", s), localStorage.removeItem("tb_gen"));
      else ok(g, "gen") && localStorage.setItem("tb_gen", JSON.stringify(g));
    }
  } catch {}
  try {
    const s = localStorage.getItem("tb_genp");
    if (s) {
      let P = null;
      try {
        P = JSON.parse(s);
      } catch {}
      if (!DvO(P)) (DvQA("genp", "rec", s), localStorage.removeItem("tb_genp"));
      else {
        let c = 0;
        for (const k of Object.keys(P)) DvO(P[k]) ? (c += ok(P[k], "genp")) : (DvQA("genp", "rec", { k, v: P[k] }), delete P[k], c++);
        c && localStorage.setItem("tb_genp", JSON.stringify(P));
      }
    }
  } catch {}
}
/* first-entry chat (localStorage tb_ob), the fat-loss pace (tb_food.pace) and the name (tb_prof.nm), 01.01.2027: a broken answer goes to the quarantine, the chat asks it again */
function DvOnb() {
  const g = k => {
      const s = localStorage.getItem(k);
      if (!s) return null;
      const j = zt(s, null);
      return DvO(j) ? j : s;
    },
    num = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi,
    str = n => v => typeof v == "string" && v.length <= n,
    one =
      (...L) =>
      v =>
        L.includes(v),
    list = f => v => Array.isArray(v) && v.every(f) && new Set(v).size === v.length,
    F = {
      s: one(...ObS),
      nm: str(30),
      sex: one("m", "f"),
      u: one("kg", "lb"),
      age: str(30),
      h: str(30),
      wt: str(30),
      st: num(0, 3),
      goal: one("loss", "keep", "mass"),
      pace: one(...PcL),
      lvl: num(0, 2),
      n: num(1, 7),
      n0: num(1, 7),
      wd: list(num(0, 6)),
      p0: list(num(0, 6)),
      tr: num(1, 7),
      sd: v => typeof v == "string" && DvDt(v) === v,
      so: num(0, 1),
      sk: num(0, 99),
      nt: v =>
        DvO(v) &&
        ["loss", "keep", "mass"].includes(v.g) &&
        (v.t === null || (Array.isArray(v.t) && v.t.length === 4 && v.t.every(x => typeof x == "number"))),
      pl: num(0, 2),
      hl: v => v === null || list(one(...Xu.map(x => x[0])))(v),
      gid: str(40),
      gsg: str(400),
      rm: v => v === "off" || (typeof v == "string" && /^\d\d:\d\d$/.test(v)),
    };
  const t = g("tb_ob");
  if (typeof t == "string") (DvQA("ob", "rec", t), localStorage.removeItem("tb_ob"));
  else if (t) {
    let c = 0;
    for (const f in F)
      if (t[f] !== void 0 && !F[f](t[f])) {
        if (DvNs(t[f]) && F[f](+t[f])) ((t[f] = +t[f]), DvN("ob." + f + ".fix"));
        else if (typeof t[f] == "number" && F[f](String(t[f]))) ((t[f] = String(t[f])), DvN("ob." + f + ".fix"));
        else (DvQA("ob", f, { f, v: t[f] }), delete t[f]);
        c++;
      }
    !t.dn && !t.s && ((t.s = "name"), c++);
    c && localStorage.setItem("tb_ob", JSON.stringify(t));
  }
  const f = g("tb_food");
  if (DvO(f) && f.pace !== void 0 && !PcL.includes(f.pace)) {
    PcL.includes(+f.pace) && DvNs(f.pace)
      ? ((f.pace = +f.pace), DvN("food.pace.fix"))
      : (DvQA("food", "pace", { f: "pace", v: f.pace }), delete f.pace);
    localStorage.setItem("tb_food", JSON.stringify(f));
  }
  if (DvO(f) && f.gk !== void 0 && f.gk !== "recomp") {
    DvQA("food", "gk", { f: "gk", v: f.gk });
    delete f.gk;
    localStorage.setItem("tb_food", JSON.stringify(f));
  }
  const p = g("tb_prof");
  if (DvO(p) && p.nm !== void 0 && !(typeof p.nm == "string" && p.nm.trim() && p.nm.length <= 30)) {
    DvQA("prof", "nm", { f: "nm", v: p.nm });
    delete p.nm;
    localStorage.setItem("tb_prof", JSON.stringify(p));
  }
}
/* Settings: «Відкладено записів: N» next to the data export (only when N > 0) */
function DvRow() {
  const n = DvQn();
  return n
    ? '<div class="bwrow dvq"><span class="bi"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18v4H3z"/><path d="M5 11v9h14v-9"/><path d="M10 15h4"/></svg></span><span><b>' +
        a("Отложено записей: ") +
        n +
        '</b><br><small class="muted">' +
        a("Записи, которые приложение не смогло прочитать. Они хранятся 30 дней и попадают в выгрузку данных.") +
        "</small></span></div>"
    : "";
}
