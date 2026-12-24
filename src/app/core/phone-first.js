/* 22.12 (code review item 4, «phone first» for every record): every nt.set / nt.del is first written on the phone, localStorage "tb_q_<Telegram id>_<key>" = {at, h: hashes of what the cloud may hold (before this write + earlier unfinished writes), n: hash of the new value, v: the value, null = deleted}, and removed only when CloudStorage confirms.
   nt.get returns the phone's value while the cloud still holds one of h (or is broken) and sends it again; another value in the cloud = a newer write from another device, it stays. «plans» keeps its own mark tb_bk_pt (PlW/PlB). Never a key in CloudStorage. */
const CqT = new Set(),
  CqB = {},
  CqX = {},
  CqLs = {},
  CqQ = {},
  CqV = {};
let CqTm = 0,
  CqAt = 0,
  CqLr = 0;
function CqPf() {
  return "tb_q_" + PjU() + "_";
}
/* the first hash is what the cloud held before the first unfinished write: it always stays in the list */
function CqN(h, n) {
  h = [].concat(h || []);
  const L = [...new Set([...h, n])];
  return L.length > 60 ? [L[0], ...L.slice(-59)] : L;
}
function CqG(t) {
  try {
    const e = JSON.parse(localStorage.getItem(CqPf() + t) || "null");
    return e && Array.isArray(e.h) && typeof e.n == "string" && (e.v === null || typeof e.v == "string") ? e : null;
  } catch {
    return null;
  }
}
function CqD(t) {
  try {
    localStorage.removeItem(CqPf() + t);
  } catch {}
}
function CqH(k) {
  try {
    return k === "plans" ? !!localStorage.getItem("tb_bk_pt") : /^pk(_|$)/.test(k) || !!CqG(k);
  } catch {
    return !1;
  }
}
function CqS(t, v) {
  if (t === "plans" || o.demo) return;
  const e = CqG(t);
  CqT.add(t);
  CqV[t] = (CqV[t] || 0) + 1;
  v = v == null ? null : String(v);
  const j = JSON.stringify({ at: Date.now(), h: e ? e.h : [t in CqB ? CqB[t] : "?"], n: PlH(v), v });
  try {
    localStorage.setItem(CqPf() + t, j);
  } catch {
    /* no room: an older copy must not win later */ CqD(t);
    CpX(1);
    try {
      localStorage.setItem(CqPf() + t, j);
    } catch {
      CqD(t);
    }
  }
}
function CqC(t) {
  CqT.has(t) && (CqT.delete(t), (CqB[t] = PlH(t in Wn ? Wn[t] : "")), CqD(t));
}
function CqRm(t) {
  return (xe[t] ? xe[t].wait : Promise.resolve()).then(() =>
    t in Wn
      ? !1
      : new Promise(r => {
          const T = setTimeout(() => r(!1), 12e3);
          try {
            /* 24.12: «no error» with false is not a success: the record would be back after a restart. A key that is not in the cloud any more is */
            se.removeItem(t, (x, ok) => {
              clearTimeout(T);
              x || ok !== !1 ? r(!x) : BrKeys().then(K => r(!!K && K.length > 0 && !K.includes(t)));
            });
          } catch {
            (clearTimeout(T), r(!1));
          }
        }),
  );
}
/* called with every value really handed to CloudStorage: only such a value can turn up there later, so only these hashes are kept */
function CqSn(t, v) {
  const n = (CqLs[t] = PlH(v));
  try {
    if (t === "plans") {
      const m = JSON.parse(localStorage.getItem("tb_bk_pt") || "null");
      m && m.u === PjU() && m.n !== void 0 && !m.h.includes(n) && ((m.h = CqN(m.h, n)), LsW("tb_bk_pt", JSON.stringify(m)));
      return;
    }
    const e = CqG(t);
    e && !e.h.includes(n) && ((e.h = CqN(e.h, n)), LsW(CqPf() + t, JSON.stringify(e)));
  } catch {}
}
/* the cloud part of nt.set / nt.del for the current value; the phone copy goes away only after every answer. CqQ[t] = pack keys (pk, pk_<g>) that still have to lose a record taken out of a pack: they are written again until confirmed */
function CqW(t) {
  ee && ee.add(t);
  const g = he[t],
    on = t in Wn,
    V0 = CqV[t],
    Q0 = CqQ[t] || (CqQ[t] = new Set());
  let own;
  if (on && g && De[g]) {
    const e = String(Wn[t]);
    De[g][t] = e;
    CqSn(t, e);
    own = qe(g).then(r => r && !xe["pk_" + g]);
  } else {
    if (g) {
      delete he[t];
      Q0.add("pk");
      De[g] && (delete De[g][t], Q0.add("pk_" + g));
    }
    own = on ? PlW(t, ss(t, String(Wn[t]))).then(r => r && !xe[t]) : (CqSn(t, ""), _a(t), CqRm(t));
  }
  const L = [...Q0].map(k => {
    const q = k.slice(3),
      d = k !== "pk" && !(De[q] && Object.keys(De[q]).length);
    d && (delete De[q], _a(k));
    return (k === "pk" ? la() : d ? CqRm(k) : qe(q)).then(r => {
      const y = r && !xe[k];
      y && Q0.delete(k);
      return y;
    });
  });
  Promise.all([own, ...L])
    .then(x => {
      x.every(Boolean) && !Q0.size && t in Wn === on && CqV[t] === V0 && (t === "plans" || CqC(t));
    })
    .catch(() => {});
}
/* who is right, b = hash of the cloud value: 0 = the cloud already has it, 1 = the phone (the cloud is as before the write, or broken), 2 = another device wrote something newer */
function CqU(e, b, bad) {
  if (!bad && b === e.n) return 0;
  const n = Date.now() - e.at;
  return n < 30 * 864e5 && (bad || e.h.includes(b) || (e.h[0] === "?" && (b === PlH("") || n < 3 * 864e5))) ? 1 : 2;
}
function CqO(t, c) {
  if (t === "plans" || o.demo) return c;
  if (CqT.has(t)) return t in Wn ? String(Wn[t]) : "";
  const b = PlH(c),
    e = CqG(t);
  CqB[t] = b;
  if (!e) return CqX[t] ? BrF(t, c) : c;
  if (CqU(e, b, CqX[t]) !== 1) return (CqD(t), CqX[t] ? BrF(t, c) : c);
  e.h = CqN(e.h, b);
  try {
    LsW(CqPf() + t, JSON.stringify(e));
  } catch {}
  CqT.add(t);
  e.v === null ? delete Wn[t] : (Wn[t] = e.v);
  clearTimeout(CqTm);
  CqTm = setTimeout(() => CqL(1), 500);
  return e.v ?? "";
}
/* read keys from the cloud without touching the state of the store: {key: {v, bad, n, g}}, null = no answer; bad = a chunk is missing: L its keys, S the runs of the chunks that came, f = the first run is the start */
async function CqRd(L) {
  const R = {},
    H = await $s(L);
  if (!H) return null;
  for (const t of L) {
    const v = typeof H[t] == "string" ? H[t] : "";
    if (!v.startsWith(Lt)) {
      R[t] = { v, bad: 0, n: 0, g: "" };
      continue;
    }
    const m = es(v),
      K = [];
    for (let i = 0; i < m.n; i++) K.push(xn(t, m.g, i));
    let x = "",
      bad = 0;
    const M = [],
      S = [];
    for (let i = 0; i < K.length; i += 50) {
      const p = K.slice(i, i + 50),
        d = await $s(p);
      if (!d) return null;
      for (const k of p) {
        if (!d[k]) {
          bad = 1;
          M.push(k);
          S.length && S[S.length - 1] !== "" && S.push("");
          continue;
        }
        S.length || S.push("");
        S[S.length - 1] += d[k];
        x += d[k];
      }
    }
    R[t] = { v: x, bad, n: m.n, g: m.g, ...(bad ? { L: M, S: S.filter(Boolean), f: M[0] !== K[0] } : {}) };
  }
  return R;
}
/* before packs are written again: take pk and the packs from the cloud (another device may have packed or edited more) and put only the unsent records of this phone on top; false = the cloud did not answer */
async function CqPk() {
  const G = new Set(),
    T = [...CqT].filter(t => he[t] || (CqQ[t] && CqQ[t].size));
  if (!T.length) return !0;
  if (ee) return !1;
  for (const t of T) {
    he[t] && G.add("pk_" + he[t]);
    for (const k of CqQ[t] || []) k !== "pk" && G.add(k);
  }
  const K = ["pk", ...G],
    R = await CqRd(K);
  if (!R || ee) return !1;
  for (const k of K) {
    const c = R[k],
      x = c.bad ? null : zt(c.v, null);
    if (xe[k] || !x || typeof x != "object") continue;
    Ce[k] = c.n;
    Ie[k] = c.g;
    if (k === "pk") {
      const N = {};
      for (const g in x) if (Array.isArray(x[g])) for (const t of x[g]) (CqQ[t] && CqQ[t].has("pk")) || (N[t] = g);
      for (const t in he) t in N || delete he[t];
      Object.assign(he, N);
    } else {
      for (const t in CqQ) CqQ[t].has(k) && delete x[t];
      De[k.slice(3)] = x;
    }
  }
  return !0;
}
/* send again what the cloud has not confirmed: start, network back, app shown again, once a minute. The cloud is read first: an app left open for hours must not overwrite what another device wrote meanwhile */
async function CqL(F) {
  if (!se || o.demo) return;
  const n = Date.now();
  if (!F && n - CqAt < 5e4) return;
  if (CqLr) {
    F && (CqLr = 2);
    return;
  }
  CqAt = n;
  CqLr = 1;
  try {
    const L = [],
      PK = await CqPk();
    for (const t of [...CqT]) {
      if (xe[t] || xe["pk_" + he[t]] || (!PK && (he[t] || (CqQ[t] && CqQ[t].size)))) continue;
      he[t] || (CqQ[t] && CqQ[t].size) ? CqW(t) : L.push(t);
    }
    "plans" in Wn && !xe.plans && CqH("plans") && L.push("plans");
    for (let i = 0; i < L.length; i += 40) {
      const P = L.slice(i, i + 40),
        S = {};
      for (const t of P) S[t] = Wn[t];
      const R = await CqRd(P);
      if (!R) break;
      for (const t of P) {
        if (xe[t] || S[t] !== Wn[t]) continue;
        const c = R[t],
          b = PlH(c.v);
        if (t === "plans") {
          let m = null;
          try {
            m = JSON.parse(localStorage.getItem("tb_bk_pt") || "null");
          } catch {}
          if (!m) continue;
          Ce[t] = c.n;
          Ie[t] = c.g;
          if ((!c.bad && b === m.n) || (!c.bad && !m.h.includes(b))) {
            PlC = b;
            try {
              localStorage.removeItem("tb_bk_pt");
            } catch {}
          } else CqW(t);
          continue;
        }
        if (!CqT.has(t)) continue;
        Ce[t] = c.n;
        Ie[t] = c.g;
        const e = CqG(t) || { at: Date.now(), h: [CqB[t] || "?"], n: PlH(t in Wn ? Wn[t] : "") },
          u = CqU(e, b, c.bad);
        u === 1 ? CqW(t) : u === 0 ? CqC(t) : (CqT.delete(t), (CqB[t] = b), CqD(t));
      }
    }
  } catch {}
  const z = CqLr;
  CqLr = 0;
  z === 2 && setTimeout(() => CqL(1), 300);
}
function CqK() {
  const L = [];
  try {
    const p = CqPf();
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      k && k.startsWith(p) && L.push(k.slice(p.length));
    }
  } catch {}
  return L;
}
/* after the start: copies of keys no screen has read yet are compared and sent too; copies older than 30 days (another Telegram account on this phone) go away */
async function CqA() {
  try {
    const D = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("tb_q_")) {
        let a = 0;
        try {
          a = +JSON.parse(localStorage.getItem(k)).at || 0;
        } catch {}
        Date.now() - a > 30 * 864e5 && D.push(k);
      }
    }
    D.forEach(k => localStorage.removeItem(k));
    CpX();
    const L = CqK().filter(t => !CqT.has(t));
    for (let i = 0; i < L.length; i += 40) await nt.get(L.slice(i, i + 40));
  } catch {}
}
