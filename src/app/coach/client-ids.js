/* Permanent client ids (rebuild step 2, owner 17.12; docs/zones/data.md «Постоянные номера»). Every client of o.cl has a permanent id (cid, "k…"),
   never derived from the name. Plans and menus of a client carry cid next to who, reports next to c/cw; the name stays for the screens and for older apps
   (they read who). Rule when cid and the name disagree: a name of a CURRENT client wins (an older app re-assigned the record), a former name of the cid's client
   (pn, kept on rename / merge) follows the rename, anything else = the name wins. Two clients with one name (old data): same access / username = one client
   (copy of the second to the quarantine), different = the second gets «name (2)». Name-keyed stores (cmeas, cwell, clab, cfx._al, tb_pdc, tb_genp, tb_msexc, tb_lbuc)
   stay keyed by the current name and are moved by ClMv on rename; keys with a former name are moved on load (CiRk). CiOn=0 = the app before step 2 (tests). */
let CiOn = 1,
  CiRd = 0,
  CiCh = 0;
const CiNew = () => "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  CiI = id => (id && (o.cl || []).find(c => c && c.id === id)) || null,
  CiC0 = n => {
    n = String(n || "").trim();
    return n ? (o.cl || []).find(c => c && I(c.n, n)) || null : null;
  },
  ClR = () => (o.cl || []).filter(c => c && !c.v);
function CiC(n) {
  const c = CiC0(n);
  if (c || !CiOn) return c;
  n = String(n || "").trim();
  if (!n) return null;
  const L = (o.cl || []).filter(c => c && Array.isArray(c.pn) && c.pn.some(p => I(p, n)));
  return L.length === 1 ? L[0] : null;
}
function CiMk(n, real) {
  n = String(n || "").trim();
  if (!n || (!real && o.demo)) return null;
  o.cl = o.cl || [];
  let c = CiC0(n);
  if (!c) {
    c = { n, at: Date.now(), id: CiNew() };
    real || (c.v = 1);
    o.cl.push(c);
    CiCh = 1;
  } else {
    real && c.v && (delete c.v, (CiCh = 1));
    c.id || ((c.id = CiNew()), (CiCh = 1));
  }
  return c;
}
/* before every save of cl: ids for entries made by older code paths ({n, at} pushes), an implicit client (v: made from plan names) becomes a list client once it has data of its own */
function CiV() {
  if (!CiOn) return;
  const S = new Set();
  for (const c of o.cl || []) {
    if (!c || typeof c != "object") continue;
    (!c.id || S.has(c.id)) && (c.id = CiNew());
    S.add(c.id);
    c.v && Object.keys(c).some(k => !["n", "at", "id", "v", "pn", "cx"].includes(k)) && delete c.v;
  }
}
/* record r with the client name in field f: keep cid and the name in step; mk = a name nobody has becomes an implicit client */
function CiH(r, f, mk) {
  const w = String(r[f] == null ? "" : r[f]).trim();
  if (!w) return 0;
  const A0 = CiC0(w);
  if (A0) {
    if (r.cid !== A0.id) return ((r.cid = A0.id), 1);
    return 0;
  }
  const K = r.cid && CiI(r.cid);
  if (K && Array.isArray(K.pn) && K.pn.some(p => I(p, w))) return ((r[f] = K.n), 1);
  const P = CiC(w);
  if (P) return ((r[f] = P.n), (r.cid = P.id), 1);
  if (!mk) return r.cid ? (delete r.cid, 1) : 0;
  const N = CiMk(w);
  return N ? ((r.cid = N.id), 1) : 0;
}
function CiPl() {
  if (!CiOn || !CiRd) return 0;
  let c = 0;
  for (const p of o.plans || []) p && typeof p == "object" && p.who != null && (c += CiH(p, "who", 1));
  return c;
}
function CiRp(r) {
  if (!CiOn || !CiRd || !r || typeof r != "object") return 0;
  const n = Qt0(r),
    A0 = CiC0(n);
  if (A0) return r.cid !== A0.id ? ((r.cid = A0.id), 1) : 0;
  if (r.cid && CiI(r.cid)) return 0;
  const P = CiC(n);
  return P ? ((r.cid = P.id), 1) : 0;
}
function CiMp() {
  if (!CiOn || !CiRd || !o.mp) return;
  for (const m of o.mp.list || []) m && m.who && CiH(m, "who", 1) && eo(m);
  CiCh && ((CiCh = 0), an());
}
/* keys of a name-keyed store: a key that is a former name of exactly one client goes to its current name (merged with what is there); mk = keys nobody has become implicit clients */
function CiKm(O, e, t) {
  if (!O || typeof O != "object") return 0;
  const a0 = Object.keys(O).find(k => k === e) ?? Object.keys(O).find(k => I(k, e));
  if (a0 == null || a0 === t) return 0;
  const b0 = Object.keys(O).find(k => k !== a0 && I(k, t)),
    v = O[a0];
  if (b0 == null) O[t] = v;
  else {
    const T = O[b0];
    if (Array.isArray(T) && Array.isArray(v)) {
      const S = new Set(T.map(x => JSON.stringify(x)));
      for (const x of v) S.has(JSON.stringify(x)) || T.push(x);
    } else if (T && typeof T == "object" && v && typeof v == "object") for (const k in v) T[k] == null && (T[k] = v[k]);
  }
  delete O[a0];
  return 1;
}
function CiRk(O, mk, lc) {
  if (!CiOn || !CiRd || !O || typeof O != "object") return 0;
  let c = 0;
  for (const k of Object.keys(O)) {
    const C = CiC0(k);
    if (C) {
      const T = lc ? C.n.toLowerCase() : C.n;
      k !== T && (c += CiKm(O, k, T));
      continue;
    }
    const P = CiC(k);
    P ? (c += CiKm(O, k, lc ? P.n.toLowerCase() : P.n)) : mk && CiMk(k);
  }
  return c;
}
/* device-local stores keyed by the client name (lowercase): tb_pdc {name}, tb_genp {"c:"+name}, tb_msexc {name}, tb_lbuc {name+"|"+marker} */
function CiLs(e, t) {
  const J = (k, f) => {
      try {
        const O = JSON.parse(localStorage.getItem(k) || "{}");
        if (!O || typeof O != "object") return;
        f(O) && localStorage.setItem(k, JSON.stringify(O));
      } catch (e) {
        ErB(e);
      }
    },
    el = String(e).trim().toLowerCase(),
    tl = String(t).trim().toLowerCase();
  J("tb_pdc", O => CiKm(O, el, tl));
  J("tb_msexc", O => CiKm(O, e, t));
  J("tb_genp", O => {
    const a0 = "c:" + el,
      b0 = "c:" + tl;
    if (!(a0 in O) || a0 === b0) return 0;
    b0 in O || (O[b0] = O[a0]);
    delete O[a0];
    return 1;
  });
  J("tb_lbuc", O => {
    let c = 0;
    for (const k of Object.keys(O))
      if (k.startsWith(el + "|")) {
        const n = tl + k.slice(el.length);
        if (n === k) continue;
        n in O || (O[n] = O[k]);
        delete O[k];
        c = 1;
      }
    return c;
  });
  J("tb_genp", O => CiGf(O["c:" + tl], e, t));
  J("tb_gen", O => CiGf(O, e, t));
  CkLw();
}
/* generator profile of a renamed client: «Складу сам» keeps its draft (based / manWho are the person of the draft, ph() resets it for another person) */
function CiGf(g, e, t) {
  if (!g || typeof g != "object") return 0;
  let c = 0;
  const el = String(e).trim().toLowerCase(),
    tl = String(t).trim().toLowerCase();
  for (const f of ["based", "who", "lock"]) g[f] && g[f] !== "@me" && I(g[f], e) && g[f] !== t && ((g[f] = t), (c = 1));
  g.manWho === "c:" + el && el !== tl && ((g.manWho = "c:" + tl), (c = 1));
  return c;
}
function CiLsA() {
  try {
    for (const k of ["tb_pdc", "tb_msexc", "tb_genp", "tb_lbuc"]) {
      const O = JSON.parse(localStorage.getItem(k) || "{}") || {},
        N = new Set();
      for (const x of Object.keys(O)) {
        let n = k === "tb_genp" ? (x.startsWith("c:") ? x.slice(2) : "") : k === "tb_lbuc" ? x.split("|")[0] : x;
        n && !CiC0(n) && N.add(n);
      }
      for (const n of N) {
        const P = CiC(n);
        P && CiLs(n, P.n);
      }
    }
  } catch (e) {
    ErB(e);
  }
}
/* on load (mp, after the data check): ids, one client per name, cid on plans / reports, former names of local stores; idempotent (a second run changes nothing) */
function CiMig() {
  if (!CiOn) return;
  CiRd = 1;
  let cc = 0;
  const L = (o.cl = Array.isArray(o.cl) ? o.cl : []),
    S = new Map(),
    ids = new Set(),
    U = x =>
      String(x || "")
        .replace(/^@/, "")
        .trim()
        .toLowerCase();
  for (let i = 0; i < L.length; i++) {
    const c = L[i];
    if (!c || typeof c != "object") continue;
    if (!c.id || ids.has(c.id)) ((c.id = CiNew()), cc++);
    ids.add(c.id);
    const k = String(c.n).trim().toLowerCase(),
      f = S.get(k);
    if (!f) {
      S.set(k, c);
      continue;
    }
    if (!["sh", "un", "u"].some(x => f[x] && c[x] && U(f[x]) !== U(c[x]))) {
      DvQA("cl", "dup", c);
      for (const x in c) x !== "id" && f[x] == null && (f[x] = c[x]);
      c.pn && (f.pn = [...new Set([...(f.pn || []), ...c.pn])].slice(-10));
      f.v && !c.v && delete f.v;
      L.splice(i--, 1);
      cc++;
      continue;
    }
    let j = 2,
      nn;
    do nn = String(c.n).trim() + " (" + j++ + ")";
    while (L.some(x => x && I(x.n, nn)));
    c.n = nn;
    delete c.v;
    S.set(nn.toLowerCase(), c);
    cc++;
    DvN("cl.n.split");
    c.sh && setTimeout(() => Xo(c), 2500);
  }
  CiCh = 0;
  const pc = CiPl();
  let rc = 0;
  for (const r of o.reps || []) CiRp(r) && (rc++, setTimeout(() => An(r), 1500 + rc * 30));
  (cc || CiCh) && ((CiCh = 0), setTimeout(an, 1500));
  pc && setTimeout(jt, 1500);
  CkLs();
  CiLsA();
  CkLw();
  o.cfx && o.cfx._al && CkA("a", o.cfx._al) + CiRk(o.cfx._al, 0, 1) && CfxW();
  CkQ("cfx");
}
/* rename a client (cledit): the name changes in every record and store, cid stays; the old name is kept in pn so data that arrives under it later finds the client */
async function ClMv(e, t) {
  e = String(e).trim();
  t = String(t).trim();
  if (!e || !t || e === t) return;
  await Gn();
  await WLg();
  try {
    await CLbL();
  } catch {}
  const c = CiC0(e) || CiMk(e, 1),
    R = o.reps.filter(r => I(Qt(r), e));
  c.pn = [...new Set([...(c.pn || []).filter(x => !I(x, t)), ...(I(e, t) ? [] : [c.n])])].slice(-10);
  c.pn.length || delete c.pn;
  c.n = t;
  delete c.v;
  an();
  for (const p of o.plans) p && (p.cid === c.id || I(p.who, e)) && String(p.who || "").trim() && ((p.who = t), (p.cid = c.id));
  jt();
  R.forEach(r => {
    ((r.cw = t), (r.cid = c.id), An(r));
  });
  rt && CiKm(rt, e, t) && js();
  WL && CiKm(WL, e, t) && WLs();
  CLB && CLbLd && CiKm(CLB, e, t.toLowerCase()) && LbSv(t);
  const m = o.cfx && o.cfx._al;
  m && CiKm(m, e.toLowerCase(), t.toLowerCase()) && CfxW();
  ((o.mp && o.mp.list) || []).forEach(x => {
    (x.cid === c.id || I(x.who, e)) && x.who && ((x.who = t), (x.cid = c.id), eo(x));
  });
  {
    const P = Pe[e.toLowerCase()];
    P && !I(e, t) && ((Pe[t.toLowerCase()] = P), delete Pe[e.toLowerCase()]);
  }
  CiLs(e, t);
  for (const k of ["pwho", "mwho", "lwho", "_cln"]) o[k] && I(o[k], e) && (o[k] = t);
  o.hf && o.hf.startsWith("c:") && I(o.hf.slice(2), e) && (o.hf = "c:" + t);
  o.gen && CiGf(o.gen, e, t);
  c.sh && Xo(c);
}
/* merge (clmergego): the merged name becomes a former name of the target, its stores move to the target (loaded ones now, the rest on their next load) */
function CiMg(e, s, n) {
  if (!CiOn || !s) return;
  s.pn = [...new Set([...(s.pn || []), ...((n && n.pn) || []), e])].filter(x => !I(x, s.n)).slice(-10);
  an();
  WL && CiKm(WL, e, s.n) && WLs();
  CLB && CLbLd && CiKm(CLB, e, s.n.toLowerCase()) && LbSv(s.n);
  const m = o.cfx && o.cfx._al;
  m && CiKm(m, e.toLowerCase(), s.n.toLowerCase()) && CfxW();
  CiLs(e, s.n);
}
/* step 2б (18.12, docs/zones/data.md «cid в обміні»): the cid travels in the exchange. Coach → client: every sent workout (Wi: links s / x / w, inbox, upd),
   the menu pack and the requests a / w / k carry ci = the client's cid in THIS coach's list. The client keeps what it got (received plans cci, coach menu cci,
   registry localStorage tb_cci for requests) and echoes it: report r / q, wellbeing e, measurements b, menu y — the cid of that plan / request, else the list of
   known coach cids (CcL); the access snapshot carries the list. Coach: data that comes back finds the client by ci first (cl[].id, then cl[].cx = cids the coach
   tied to this client by hand: unknown sender → «Це хтось із них?» / name field), then by the old rules (pid, name, username, former names). Fields are only added:
   an older app on either side ignores ci. */
const CiV0 = x => !!CiOn && typeof x == "string" && /^k[0-9a-z]{6,20}$/.test(x),
  CiIn = v => (Array.isArray(v) ? v : [v]).filter(CiV0).slice(0, 5),
  CiInU = v => {
    const L = CiIn(v);
    return L.length ? L : void 0;
  };
function CiOf(n) {
  if (!CiOn) return "";
  n = String(n || "").trim();
  if (!n) return "";
  const c = CiC0(n) || CiC(n);
  return (c && c.id) || "";
}
function CiPf(p) {
  if (!CiOn || !p || p.who == null || !String(p.who).trim()) return "";
  const k = p.cid && CiI(p.cid);
  return k && I(k.n, p.who) ? k.id : CiOf(p.who);
}
function CiFi(v) {
  if (!CiOn) return null;
  for (const x of CiIn(v)) {
    const c = CiI(x) || (o.cl || []).find(c => c && Array.isArray(c.cx) && c.cx.includes(x));
    if (c && !_i(c.n)) return c;
  }
  return null;
}
const CiFn = v => {
  const c = CiFi(v);
  return c ? c.n : "";
};
/* the coach saved data that came with an unknown ci under client n: the next data with this ci finds n */
function CiAx(n, v) {
  if (!CiOn) return;
  const L = CiIn(v).filter(x => !CiFi(x));
  if (!L.length) return;
  n = String(n || "").trim();
  const c = CiC0(n) || CiMk(n);
  if (!c) return;
  const X0 = Array.isArray(c.cx) ? c.cx : [],
    X = [...new Set([...X0.filter(CiV0), ...L])].filter(x => x !== c.id).slice(-5);
  /* pushed out by the limit: not a lost card (restore-cards.js) */ CRdel(X0.filter(x => !X.includes(x)));
  JSON.stringify(X) !== JSON.stringify(c.cx) && ((c.cx = X), an());
}
/* «Це хтось із них?» (repmerge): the unknown name n becomes a former name of s, its implicit client and the cids of its reports go to s */
function CiRm(n, s, X) {
  if (!CiOn) return;
  const T = CiC0(s);
  if (!T) return;
  const V = (o.cl || []).find(c => c && c.v && c !== T && I(c.n, n));
  V && ((o.cl = o.cl.filter(c => c !== V)), an(), (X = [V.id, ...X]));
  for (const x of X) CiAx(s, x);
  CiMg(n, T, null);
}
/* client side: cids my coaches gave me (requests a / w / k) [ci, coach name, at] ≤5; own links (my username, or a cid of my own client list) never add one */
function CcAdd(ci, c, u) {
  if (!CiOn || !CiV0(ci) || CiI(ci)) return;
  try {
    const me = ha().toLowerCase();
    if (
      me &&
      String(u || "")
        .replace(/^@/, "")
        .toLowerCase() === me
    )
      return;
    let L = JSON.parse(localStorage.getItem("tb_cci") || "[]");
    Array.isArray(L) || (L = []);
    L = [[ci, Y(c, 40), Date.now()], ...L.filter(x => Array.isArray(x) && x[0] !== ci)].slice(0, 5);
    localStorage.setItem("tb_cci", JSON.stringify(L));
  } catch {}
}
/* every coach cid known to this phone, newest first: received coach plans, the coach menu, requests */
function CcL() {
  if (!CiOn) return [];
  const M = new Map(),
    add = (x, t) => {
      CiV0(x) && !CiI(x) && (+t || 0) >= (M.get(x) ?? -1) && M.set(x, +t || 0);
    };
  for (const p of o.plans || []) p && !p.who && p.cci && add(p.cci, p.upd || p.rcv);
  const me = o.mp && o.mp.me;
  me && me.cci && add(me.cci, 1);
  try {
    for (const x of JSON.parse(localStorage.getItem("tb_cci") || "[]") || []) Array.isArray(x) && add(x[0], x[2]);
  } catch {}
  return [...M.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(x => x[0])
    .slice(0, 5);
}
/* what a reply carries: the cid of its plan / request, else the list (nothing when none is known) */
function CcE(ci) {
  if (CiV0(ci)) return ci;
  const L = CcL();
  return L.length ? L : void 0;
}
/* step 2б (б) «ключі сховищ за номером» (18.12, docs/zones/data.md «Keys of the client stores»): WHO owns a key of a client store is decided by the cid.
   The stores stay keyed by the name (older apps on the same account read them; the keys of cmeas are client names for We() of every older app, so cid keys
   would show «k…» clients there). Next to them a binding key → [cid, hash of its value]: CloudStorage «cik» {m: cmeas, w: cwell, l: clab, a: cfx._al},
   phone «tb_cikp» {pdc: tb_pdc, sx: tb_msexc, gp: tb_genp, lu: tb_lbuc}. It is rebuilt after every save / load of a store (CkQ ← nt.set), phone stores at start,
   on hide and after a rename (CkLw). On load a key whose value did not change since its binding goes to the cid's client under the client's CURRENT name
   (CkA / CkLs), before the name rules of 2а (CiRk / CiLsA): a client renamed on another phone, whose old name went to a new client, keeps his data.
   A value changed by an older app (hash differs), no binding, an unknown cid → the name rules as before. Screens, numbers and the stored shapes do not change. */
/* var: nt.set may run before this line (CkQ) */
var CK = {},
  CKJ = "",
  CkD = { m: 0, w: 0, l: 1, a: 1, pdc: 1, sx: 0, gp: 2, lu: 3 },
  CkLK = { pdc: "tb_pdc", sx: "tb_msexc", gp: "tb_genp", lu: "tb_lbuc" },
  CkCS = { cmeas: "m", cwell: "w", clab: "l", cfx: "a" };
function CkH(v) {
  const s = JSON.stringify(v) ?? "";
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = Math.imul(h, 33) ^ s.charCodeAt(i);
  return (h >>> 0).toString(36) + "." + s.length.toString(36);
}
/* the client name inside a key of store d */
function CkN(d, k) {
  const t = CkD[d];
  k = String(k);
  return t === 2 ? (k.startsWith("c:") ? k.slice(2) : "") : t === 3 ? (k.includes("|") ? k.slice(0, k.indexOf("|")) : "") : k;
}
function CkB(d, O) {
  const B = {};
  if (!O || typeof O != "object" || Array.isArray(O)) return B;
  for (const k of Object.keys(O)) {
    const n = CkN(d, k),
      c = n && CiC0(n);
    c && c.id && (B[k] = [c.id, CkH(O[k])]);
  }
  return B;
}
/* a stored binding, cleaned: anything but {store: {key: [cid, hash]}} is dropped (a derived index, rebuilt on the next save) */
function CkP(v, D) {
  const R = {};
  let x = v;
  if (typeof x == "string")
    try {
      x = JSON.parse(x);
    } catch {
      x = null;
    }
  if (!x || typeof x != "object" || Array.isArray(x)) return R;
  for (const d of D) {
    const s = x[d];
    if (!s || typeof s != "object" || Array.isArray(s)) continue;
    const T = {};
    for (const k of Object.keys(s)) {
      const b = s[k];
      Array.isArray(b) && CiV0(b[0]) && typeof b[1] == "string" && (T[k] = [b[0], b[1]]);
    }
    R[d] = T;
  }
  return R;
}
/* keys of store d whose unchanged value belongs to a client that has another name now: [[key, client]] */
function CkM(d, O, B) {
  const R = [];
  if (!CiOn || !CiRd || !B || !O || typeof O != "object" || Array.isArray(O)) return R;
  for (const k of Object.keys(O)) {
    const b = B[k];
    if (!b) continue;
    const c = CiI(b[0]),
      n = CkN(d, k);
    if (!c || !n || I(n, c.n) || CkH(O[k]) !== b[1]) continue;
    R.push([k, c]);
  }
  return R;
}
/* a CloudStorage store on load (CiKm merges into an existing key of the client) */
function CkA(d, O) {
  let c = 0;
  for (const [k, C] of CkM(d, O, CK[d])) c += CiKm(O, k, CkD[d] ? C.n.toLowerCase() : C.n);
  return c;
}
function CkQ(t) {
  const d = CkCS && CkCS[t];
  if (!d || !CiOn) return;
  (CkQ.s = CkQ.s || new Set()).add(d);
  clearTimeout(CkQ.t);
  CkQ.t = setTimeout(CkF, 1500);
}
function CkF() {
  clearTimeout(CkQ.t);
  const S = CkQ.s || new Set();
  CkQ.s = new Set();
  if (!CiOn || !CiRd || !S.size) return;
  const O = { m: rt, w: WL, l: CLbLd ? CLB : null, a: o.cfx && typeof o.cfx == "object" ? o.cfx._al || {} : null };
  for (const d of S)
    if (O[d] && typeof O[d] == "object") {
      const B = CkB(d, O[d]);
      Object.keys(B).length ? (CK[d] = B) : delete CK[d];
    }
  const j = JSON.stringify(CK);
  j !== CKJ && ((CKJ = j), nt.set("cik", j));
}
/* phone stores: apply at start (CiMig), before CiLsA; CiLs moves every phone store of the name, as a rename on this phone would have */
function CkLs() {
  if (!CiOn || !CiRd) return;
  try {
    const B = CkP(localStorage.getItem("tb_cikp"), Object.keys(CkLK)),
      mv = new Map();
    for (const d in CkLK) {
      let O = {};
      try {
        O = JSON.parse(localStorage.getItem(CkLK[d]) || "{}") || {};
      } catch {}
      for (const [k, C] of CkM(d, O, B[d])) {
        const n = CkN(d, k);
        mv.has(n.toLowerCase()) || mv.set(n.toLowerCase(), [n, C]);
      }
    }
    for (const [n, C] of mv.values()) (CiLs(n, C.n), o.gen && CiGf(o.gen, n, C.n));
  } catch (e) {
    ErB(e);
  }
}
function CkLw() {
  if (!CiOn || !CiRd) return;
  try {
    const B = {};
    for (const d in CkLK) {
      let O = {};
      try {
        O = JSON.parse(localStorage.getItem(CkLK[d]) || "{}") || {};
      } catch {}
      const b = CkB(d, O);
      Object.keys(b).length && (B[d] = b);
    }
    const j = JSON.stringify(B),
      v = localStorage.getItem("tb_cikp");
    v !== j && !(v == null && j === "{}") && localStorage.setItem("tb_cikp", j);
  } catch (e) {
    ErB(e);
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden)
    try {
      (CkF(), CkLw());
    } catch (e) {
      ErB(e);
    }
});
/* read-only hook for the e2e tests (tools/e2e/specs/client-ids.spec.js): who is the client of a record / of a name */
window.__ci = {
  ld: async () => {
    await Gn();
    await WLg();
    try {
      await CLbL();
    } catch {}
  },
  ck: () => {
    CkQ.s = new Set(Object.values(CkCS));
    CkF();
    CkLw();
    return { c: CK, l: CkP(localStorage.getItem("tb_cikp"), Object.keys(CkLK)) };
  },
  fi: v => CiFn(v),
  cc: () => CcL(),
  we: () => We(),
  qt: r => Qt(r),
  cn: n => {
    const c = CiC(n);
    return c ? c.n : "";
  },
  nplans: n => o.plans.filter(p => I(p.who, n)).length,
};
