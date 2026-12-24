/* 22.12 (code review item 4, «phone first» for every record): every nt.set / nt.del is first written on the phone, localStorage "tb_q_<Telegram id>_<key>" = {at, h: hashes of what the cloud may hold (before this write + earlier unfinished writes), n: hash of the new value, v: the value, null = deleted}, and removed only when CloudStorage confirms.
   nt.get returns the phone's value while the cloud still holds one of h (or is broken) and sends it again; another value in the cloud = a newer write from another device, it stays. «plans» keeps its own mark tb_bk_pt (PlW/PlB). Never a key in CloudStorage. */
const CqT = new Set(),
  CqB = {},
  CqX = {},
  CqLs = {},
  CqQ = {},
  CqV = {},
  CqE = {},
  PkB = {} /* hash of what the cloud holds in pk / pk_<g>, as read or confirmed */,
  CqF = new Set();
let CqTm = 0,
  CqAt = 0,
  CqSt = 0,
  CqZ = 0,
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
  /* b = the records the cloud held before the first unfinished write (merge.js) */
  const j = JSON.stringify({
    at: Date.now(),
    h: e ? e.h : [t in CqB ? CqB[t] : "?"],
    n: PlH(v),
    v,
    b: (e ? e.b : SyBs(t)) || void 0,
  });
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
  CqT.has(t) && (CqT.delete(t), (CqB[t] = PlH(t in Wn ? Wn[t] : "")), SyWr(t, t in Wn ? String(Wn[t]) : ""), CqD(t));
}
function CqRm(t) {
  return (xe[t] ? xe[t].wait : Promise.resolve()).then(() => (t in Wn ? !1 : RmK(t)));
}
/* the only place that removes a key itself (its chunks have names of their own). One removal of a key at a time, and the next write of that key waits for its answer (ss):
   Telegram sends every call apart, a removal that came later than the write took the new record away (24.12, owner's list of 7, item 2). No answer for 12 s → the write goes on;
   an answer after that → the record is sent once more */
const RmQ = {};
function RmK(t) {
  if (RmQ[t]) return RmQ[t];
  let late = 0;
  const p = new Promise(r => {
    const T = setTimeout(() => ((late = 1), r(!1)), 12e3),
      f = v => {
        clearTimeout(T);
        r(v);
        late && RmLt(t);
      };
    try {
      /* 24.12: «no error» with false is not a success: the record would be back after a restart. A key that is not in the cloud any more is */
      se.removeItem(t, (x, ok) => (x || ok !== !1 ? f(!x) : BrKeys().then(K => f(!!K && K.length > 0 && !K.includes(t)))));
    } catch {
      f(!1);
    }
  });
  RmQ[t] = p;
  return p.finally(() => {
    RmQ[t] === p && delete RmQ[t];
  });
}
function RmLt(t) {
  if (/^pk(_|$)/.test(t)) return void (t === "pk" ? la() : De[t.slice(3)] && qe(t.slice(3)));
  if (!(t in Wn) || he[t]) return;
  CqS(t, Wn[t]);
  CqW(t);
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
/* may the write S of key t be repeated: 1 = the cloud is as before it (or already has it), 0 = another device wrote something else, -1 = no reliable answer */
async function CqSf(t, S) {
  const R = await CqRd([t]);
  if (!R) return -1;
  const c = (await CqOk(R))[t];
  if (c.no === 1) return -1;
  if (c.bad) return 1;
  const b = PlH(c.v);
  let h = [CqLs[t]];
  if (/^pk(_|$)/.test(t)) h.push(PkB[t] || PlH(""));
  else if (t === "plans") {
    const m = zt(localStorage.getItem("tb_bk_pt"), null);
    h.push(PlC);
    m && m.u === PjU() && (h = h.concat(m.h, m.n));
  } else {
    const e = CqG(t);
    h = h.concat(e ? [...e.h, e.n] : t in CqB ? CqB[t] : "?");
    /* never read before the write: what is there now is the start to compare with */
    h.includes("?") && (S.b0 === void 0 && (S.b0 = b), h.push(S.b0));
  }
  if (h.includes(b)) return 1;
  if (c.no) return -1;
  /* the text of the other device and when it was first seen: ss decides whose value stays */
  S.o = c.v;
  S.ct = S.ct || Date.now();
  return 0;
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
/* who is right, b = hash of the cloud value: 0 = the cloud already has it, 1 = the phone (the cloud is as before the write, or broken), 2 = another device wrote something newer.
   24.12: the age of the copy decides only when there is nothing to compare with (broken, or never read before the write); an unsent change the cloud was not changed after never gets old */
function CqU(e, b, bad) {
  if (!bad && b === e.n) return 0;
  if (!bad && e.h.includes(b)) return 1;
  const n = Date.now() - e.at;
  return (bad ? n < 30 * 864e5 : e.h[0] === "?" && (b === PlH("") || n < 3 * 864e5)) ? 1 : 2;
}
function CqO(t, c) {
  if (t === "plans" || o.demo) return c;
  if (CqT.has(t)) return t in Wn ? String(Wn[t]) : "";
  const b = PlH(c),
    e = CqG(t),
    X = CqX[t] || (!c && t in he) /* on the map, but not in its pack: the pack is lost, nobody deleted the record */,
    U = !c && CqE[t]; /* an empty answer without a proof: the phone's value is shown, CqL asks the cloud again before it writes */
  if (!e && !X && SyK.test(t) && t in SyTx) {
    /* read once more (the export, a screen): what this phone compares with stays, or the next write would go over the other device's records; CqL brings them into memory */
    c && c !== SyTx[t] && (clearTimeout(CqTm), (CqTm = setTimeout(() => CqL(1), 500)));
    return c;
  }
  if (!U || !e) {
    CqB[t] = b;
    SyK.test(t) && !X && (SyTx[t] = c);
  }
  if (!e) return CqX[t] ? BrF(t, c) : c;
  if (!U) {
    const u = CqU(e, b, X);
    if (u === 2 && !X && SyK.test(t) && e.v !== null) {
      /* changed here and on another device since: both changes stay */
      const r = SyM(t, e.b, e.v, c, 0);
      if (r) {
        r.q.length && CqLq(t, JSON.stringify(r.q));
        r.f && (SyX = r.f);
        SyKeep(t, r.v, c);
        r.v === c ? delete Wn[t] : (clearTimeout(CqTm), (CqTm = setTimeout(() => CqL(1), 500)));
        return r.v;
      }
    }
    if (u !== 1) return (u ? CqLo(t, e, X, c) : CqD(t), CqX[t] ? BrF(t, c) : c);
    e.h = CqN(e.h, b);
    try {
      LsW(CqPf() + t, JSON.stringify(e));
    } catch {}
  }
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
/* an empty or a cut answer is not a proof (24.12): x.no = 1 → nothing may be written or dropped by it, asked again later; 2 = an empty answer and an empty list of keys (a new store, or no answer).
   Proof: the list of keys lacks the empty key; the chunks are not in the list and the header is still the same one (or they have not come for a day, BrSeen) */
async function CqOk(R) {
  const L = [];
  for (const t in R) R[t].bad || !R[t].v ? L.push(t) : R[t].n && BrSeen(t, 0);
  if (!L.length) return R;
  const K = await BrKeys(),
    G = [];
  for (const t of L) {
    const x = R[t];
    if (!x.bad) x.no = !K || K.includes(t) ? 1 : K.length ? 0 : 2;
    else if (K && K.includes(t) && !x.L.some(k => K.includes(k))) G.push(t);
    else x.no = BrSeen(t, 1) ? 0 : 1;
  }
  if (G.length) {
    const S = await CqRd(G);
    for (const t of G) R[t].no = S && S[t].bad && S[t].g === R[t].g ? 0 : 1;
  }
  return R;
}
/* the map of the packs as the cloud has it now (another device may have packed more): he = it without the records this phone is taking out; → the map, null = not known now */
async function CqPm() {
  if (xe.pk) return null;
  const R = await CqRd(["pk"]);
  if (!R) return null;
  const c = (await CqOk(R)).pk,
    x = c.bad ? null : zt(c.v, null);
  if (xe.pk || c.no === 1 || (c.no && Object.keys(he).length)) return null;
  PkB.pk = PlH(c.v);
  if (!x || typeof x != "object") return { ...he };
  Ce.pk = c.n;
  Ie.pk = c.g;
  const N = {};
  for (const g in x) if (Array.isArray(x[g])) for (const t of x[g]) N[t] = g;
  /* a pack this phone knows is not on the map, but still in the cloud: an older version of the app wrote its own old map over it */
  const Z = new Set(Object.values(he).filter(g => !(g in x)));
  if (Z.size) {
    const K = await BrKeys();
    if (!K || !K.length || xe.pk) return null;
    for (const t in he) Z.has(he[t]) && !(t in N) && K.includes("pk_" + he[t]) && ((N[t] = he[t]), (CqZ = 1));
  }
  const H = { ...N };
  for (const t in CqQ) CqQ[t].has("pk") && delete H[t];
  for (const t in he) t in H || delete he[t];
  Object.assign(he, H);
  return N;
}
const CqPq = t => !!(he[t] || (CqQ[t] && CqQ[t].size));
/* before packs are written: take pk and the packs from the cloud (another device may have packed or edited more), the unsent records of this phone go on top one by one.
   S = records whose packs are fresh and free, V = what the cloud holds in the pack for a record, M = the map, W = running writes to wait for, no = the cloud did not answer */
async function CqPk() {
  const r = { S: new Set(), V: {}, M: {}, W: [], T: new Set(), no: 0 };
  if (![...CqT].some(t => /^[wr]_/.test(t) || CqPq(t))) return r;
  if (ee || xe.pk) return (xe.pk && r.W.push(xe.pk.wait), (r.no = 1), r);
  const M = await CqPm();
  if (!M || ee) return ((r.no = 1), r);
  r.M = M;
  const T = [...CqT].filter(CqPq),
    D = t => [...new Set([he[t] && "pk_" + he[t], ...(CqQ[t] || [])])].filter(k => k && k !== "pk"),
    K = [...new Set(T.flatMap(D))],
    F = new Set(),
    R = K.length ? await CqRd(K) : {};
  if (!R) return ((r.no = 1), r);
  await CqOk(R);
  if (ee || xe.pk) return (xe.pk && r.W.push(xe.pk.wait), (r.no = 1), r);
  for (const k of K) {
    const c = R[k],
      g = k.slice(3);
    if (xe[k] || c.no) {
      xe[k] && r.W.push(xe[k].wait);
      continue;
    }
    F.add(k);
    PkB[k] = PlH(c.v);
    let x = c.bad ? null : zt(c.v, null);
    /* another device emptied and removed this pack; a pack that is still on the map but gone is written again from memory */
    if (!c.bad && !c.v && !Object.values(M).includes(g)) x = {};
    if (!x || typeof x != "object") continue;
    Ce[k] = c.n;
    Ie[k] = c.g;
    for (const t of T) M[t] === g && typeof x[t] == "string" && (r.V[t] = x[t]);
    for (const t in CqQ) CqQ[t].has(k) && delete x[t];
    De[g] = x;
  }
  r.T = new Set(T);
  for (const t of T) D(t).every(k => F.has(k)) && r.S.add(t);
  return r;
}
/* a record in a pack is never written from memory at once: the pack in memory is as old as the start of the app, and the whole pack would go over what another device wrote. CqL reads it first */
function CqGo(t) {
  /* read as «empty» without a proof: the cloud is asked first */
  const E = CqE[t] && (t === "plans" ? CqH(t) : CqT.has(t));
  if (!E && !CqPq(t)) return SyK.test(t) && t in Wn ? SyPre(t) : CqW(t);
  E && (PlW(t, Promise.resolve(!1)), CqH(t) || zs0());
  CqPq(t) && CqF.add(t);
  ee && ee.add(t);
  clearTimeout(CqTm);
  CqTm = setTimeout(() => CqL(1), 60);
}
/* the cloud's version stays. A workout / report of this phone, or a value nobody could compare, goes to the quarantine, not away */
function CqLo(t, e, bad, w) {
  CqD(t);
  e && (bad || e.h[0] === "?" || /^[wr]_/.test(t)) ? CqLq(t, e.v) : e && CqLdf(t, e.v, w);
}
/* two devices changed one record (24.12): what the losing text v has and the winning one w has not goes to the quarantine — records of a list, fields of an object. Only what a person entered, not indexes and settings; the active workout has its own copy tb_actm. A client's access token never goes there */
function CqLdf(t, v, w) {
  if (v == null || !/^(plans|cl|labs|clab|foods|meas|cmeas|mwell|cwell|ex|mpidx|cfx|eat|eatt|eatn|fx|mpd|mpm|w|r)(_|$)/.test(t)) return;
  const a = zt(v, null),
    b = zt(w, null);
  if (!a || typeof a != "object") return;
  if (t === "cl") for (const L of [a, b]) Array.isArray(L) && L.forEach(x => x && (delete x.sh, delete x.shl));
  let d;
  if (Array.isArray(a)) {
    const S = new Set((Array.isArray(b) ? b : []).map(x => JSON.stringify(x)));
    d = a.filter(x => !S.has(JSON.stringify(x)));
    if (!d.length) return;
  } else {
    d = {};
    for (const k in a) JSON.stringify(a[k]) !== JSON.stringify(b && b[k]) && (d[k] = a[k]);
    if (!Object.keys(d).length) return;
  }
  CqLq(t, JSON.stringify(d));
}
function CqLq(t, v) {
  if (v == null || t === "quar") return;
  try {
    DvQA(/^w_/.test(t) ? "hist" : /^r_/.test(t) ? "reps" : t.replace(/_.*$/, "_*"), "unsent", { key: t, v });
  } catch (x) {
    ErB(x);
  }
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
  CqLd();
  let W = [];
  try {
    await SyRf();
    const L = [],
      O = [],
      E0 = PlH(""),
      PK = await CqPk(),
      Eg = t => CqG(t) || { at: Date.now(), h: [CqB[t] || "?"], n: PlH(t in Wn ? Wn[t] : ""), v: t in Wn ? String(Wn[t]) : null };
    W = PK.W;
    if (PK.no && !W.length && !ee && CqF.size) {
      /* the cloud did not answer about the packs: the change stays on the phone, said once */
      CqF.clear();
      zs0(!0);
    }
    for (const t of [...CqT]) {
      const p = CqPq(t);
      if (xe[t]) {
        p && W.push(xe[t].wait);
        continue;
      }
      if (PK.no && (p || /^[wr]_/.test(t))) continue;
      if (!p) {
        L.push(t);
        continue;
      }
      /* not in S: its pack is busy or did not come, or the record was changed during the reading */
      if (!PK.S.has(t)) {
        !W.length && PK.T.has(t) && CqF.delete(t) && zs0(!0);
        continue;
      }
      const F = CqF.delete(t);
      if (t in PK.V) {
        const e = Eg(t),
          b = PlH(PK.V[t]),
          g = PK.M[t];
        let u = CqU(e, b, 0);
        if (u === 2 && F) {
          /* changed here a moment ago = the last change, as with every other key; the text of the other device goes to the quarantine */
          CqLq(t, PK.V[t]);
          CqB[t] = b;
          CqSn(t, PK.V[t]);
          u = 1;
        }
        if (u === 1 || (u === 0 && CqQ[t] && CqQ[t].size)) O.push(t);
        else if (u === 0) CqC(t);
        else {
          /* another device changed this record in the pack after our copy was made */
          CqQ[t] && CqQ[t].clear();
          he[t] = g;
          (De[g] = De[g] || {})[t] = PK.V[t];
          CqT.delete(t);
          CqB[t] = PlH(PK.V[t]);
          CqLo(t, e);
        }
      } else he[t] ? O.push(t) : L.push(t);
    }
    O.forEach(CqW);
    /* packs were put back on the map: the map is written too */
    CqZ && !PK.no && !ee && ((CqZ = 0), la());
    "plans" in Wn && !xe.plans && CqH("plans") && L.push("plans");
    /* exercises alone and first: the plans hold their numbers */
    const X0 = L.indexOf("ex");
    X0 >= 0 && (L.splice(X0, 1), L.unshift("ex"));
    for (let i = 0; i < L.length; i += X0 >= 0 && !i ? 1 : 40) {
      const P = L.slice(i, X0 >= 0 && !i ? 1 : i + 40),
        S = {};
      for (const t of P) S[t] = Wn[t];
      const R = await CqRd(P);
      if (!R) {
        L.some(t => SyK.test(t) && CqF.delete(t)) && zs0(!0);
        break;
      }
      await CqOk(R);
      for (const t of P) {
        if (xe[t] || S[t] !== Wn[t] || R[t].no === 1) continue;
        R[t].no || delete CqE[t];
        const c = R[t],
          b = PlH(c.v),
          /* changed here a moment ago = the last change */
          N = SyK.test(t) && CqF.delete(t);
        if (t === "plans") {
          let m = null;
          try {
            m = JSON.parse(localStorage.getItem("tb_bk_pt") || "null");
          } catch {}
          if (!m || (c.no && !m.h.includes(b))) continue;
          Ce[t] = c.n;
          Ie[t] = c.g;
          const G = !c.bad && !c.no && b !== m.n && !m.h.includes(b) ? SyGo(t, c.v, N) : 0;
          if (G) G === 2 && CqW(t);
          else if (!c.bad && N && b !== m.n && !m.h.includes(b)) (CqLdf(t, c.v, Wn[t]), CqSn(t, c.v), CqW(t));
          else if ((!c.bad && b === m.n) || (!c.bad && !m.h.includes(b))) {
            b === m.n ? (SyTx[t] = c.v) : (CqLdf(t, Wn[t], c.v), SyTk(t, c.v));
            PlC = b;
            try {
              localStorage.removeItem("tb_bk_pt");
            } catch {}
          } else CqW(t);
          continue;
        }
        /* packed by another call meanwhile: the next round */
        if (!CqT.has(t) || he[t]) continue;
        const e = Eg(t);
        if (c.no && !e.h.includes(E0)) continue;
        Ce[t] = c.n;
        Ie[t] = c.g;
        const u = CqU(e, b, c.bad),
          Q = CqQ[t] && CqQ[t].size;
        if (u === 2 && !c.bad && !c.no && !Q) {
          const G = SyGo(t, c.v, N);
          G === 2 && CqW(t);
          if (G) continue;
          if (N) {
            (CqLdf(t, c.v, Wn[t]), (CqB[t] = b), CqSn(t, c.v), CqW(t));
            continue;
          }
        }
        u === 1 || (u === 0 && Q)
          ? CqW(t)
          : u === 0
            ? CqC(t)
            : (Q && CqQ[t].clear(), CqT.delete(t), (CqB[t] = b), CqLo(t, e, c.bad, c.v), c.bad || SyTk(t, c.v));
      }
    }
  } catch (e) {
    ErB(e);
  }
  const z = CqLr;
  CqLr = 0;
  SyNf();
  /* a pack was being written: its other records go after it */
  W.length && Promise.all(W).then(() => CqL(1));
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
/* after the start: copies of keys no screen has read yet are compared and sent too. A copy is an unsent change: it never goes away by its age, also the one of another Telegram account of this phone (24.12); only an unreadable one does */
async function CqA() {
  try {
    const D = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("tb_q_")) {
        const e = zt(localStorage.getItem(k), null);
        (e && Array.isArray(e.h) && typeof e.n == "string" && (e.v === null || typeof e.v == "string")) || D.push(k);
      }
    }
    D.forEach(k => localStorage.removeItem(k));
    CpX();
  } catch (e) {
    ErB(e);
  }
  CqSt = 1;
  await CqLd();
}
/* unsent changes this session has not taken up yet. One key without a reliable answer must not hold the others, and it is asked again with every CqL (before: once per start) */
async function CqLd() {
  if (CqSt !== 1) return;
  CqSt = 2;
  try {
    const L = CqK().filter(t => !CqT.has(t));
    for (let i = 0; i < L.length; i += 40) {
      const P = L.slice(i, i + 40);
      try {
        await nt.get(P);
      } catch {
        /* no network at all: later */
        if (!(await $s(P.slice(0, 1)))) break;
        for (const t of P) await nt.get([t]).catch(() => {});
      }
    }
  } catch (e) {
    ErB(e);
  }
  CqSt = 1;
}
