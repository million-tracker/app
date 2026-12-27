/* 27.12: a client's card that is gone from the coach's list comes back by itself (before: restore-sent.js brought back only the workouts of a client who is still in the list; a card made and lost
   before the cloud had it took the workouts with it, and the same name typed again is a new number).
   The server keeps the coach's cards: number, name, @username, access token, former numbers (api pg_cl, inside /api/pg/list and /api/pg/put, field cl). Only clients the server knows anyway
   (a sent program, open access, booking); notes, payments and measurements are not sent. A card that is on the server and not in the list = lost; the coach's own delete is written there (d) and never comes back.
   Missing twice, ≥15 s apart, with the list of clients re-read from the cloud → the card is put back with the same number, then JRgo puts back its workouts. A card with the same name typed again
   takes the old number (cx) instead of a second card. Phone only: tb_crg {number: hash of what the server has} ≤500, tb_crx {number: 1 = the server knows it was deleted, 0 = not yet} ≤400,
   tb_crd [JSON [name, username, access] deleted here, until the next answer of the server] ≤50, tb_crb {number: [ms, hash]} = cards put back here ≤100.
   An old server ignores the field and answers without cl → nothing happens. docs/zones/coach-client.md «Lost client cards» */
const CRm = {},
  CRw = c => {
    const u = ga(c.un || c.u || ""),
      x = (Array.isArray(c.cx) ? c.cx : []).filter(CiV0);
    return Object.assign(
      { ci: c.id, n: String(c.n).trim().slice(0, 40) },
      u.length > 2 ? { u } : {},
      /^[A-Za-z0-9]{8,24}$/.test(String(c.sh || "")) ? { t: c.sh } : {},
      x.length ? { x } : {},
      c.v ? { v: 1 } : {},
    );
  },
  /* the marks of deleted cards: the phone's memory may be full, then they live here until the server has them */
  CRx = () => Object.assign(JRl("tb_crx", {}), CRdel._m),
  CRnm = () => [...new Set([...JRl("tb_crd", []), ...CRdel._n])].filter(x => typeof x == "string"),
  CRus = u =>
    ga(u || "")
      .toLowerCase()
      .slice(0, 32),
  /* r = a card of the server, L = CRnm(): was it deleted here by its name? Another @username or another access = another person */
  CRby = (r, L) =>
    L.some(x => {
      const [n, u, t] = zt(x, null) || [];
      return n === String(r.n).trim().toLowerCase() && !(u && r.u && u !== CRus(r.u)) && !(t && r.t && t !== r.t);
    }),
  CRh = c => CkH(CRw(c)),
  /* every number the list knows: cards and the numbers joined to them */
  CRid = () => new Set((o.cl || []).flatMap(c => (c ? [c.id, ...(Array.isArray(c.cx) ? c.cx : [])] : []))),
  /* does this phone have cards to compare: also when the whole list is gone */
  CRon = () =>
    !o.demo &&
    (JRon() || o.home === "coach" || Object.keys(JRl("tb_crg", {})).length > 0 || Object.values(CRx()).includes(0) || CRnm().length > 0);
function CRxs(X) {
  const K = Object.keys(X);
  K.slice(0, Math.max(0, K.length - 400)).forEach(i => delete X[i]);
  JRs("tb_crx", X);
  const V = JRl("tb_crx", {});
  CRdel._m = Object.fromEntries(Object.entries(X).filter(([i, v]) => V[i] !== v));
}
/* deleted by the coach, or joined to another card: its number is not a lost card any more. n = the card {n, un, u, sh} he deleted: a card of that name lost before and not back yet is deleted with it (CRok, at the next answer) */
function CRdel(L, n) {
  if (o.demo) return;
  const X = CRx();
  L.filter(CiV0).forEach(i => X[i] || (X[i] = 0));
  CRxs(X);
  if (!n) return;
  CRdel._n.add(JSON.stringify([String(n.n).trim().toLowerCase(), CRus(n.un || n.u), n.sh || ""]));
  JRs("tb_crd", CRnm().slice(-50));
}
CRdel._m = {};
CRdel._n = new Set();
/* what the server does not have yet: H = heads of /api/pg/list of the last look (programs sent before 27.12) */
function CRq(H) {
  const G = JRl("tb_crg", {}),
    X = CRx(),
    PC = new Set(Object.values(H || CRq._h || {}).map(h => h.ci));
  (o.plans || []).forEach(p => p && p.who != null && p.sent && p.cid && PC.add(p.cid));
  H && (CRq._h = H);
  return {
    s: (o.cl || [])
      .filter(c => c && CiV0(c.id) && X[c.id] == null && !_i(c.n) && (c.sh || c.bk || G[c.id] || PC.has(c.id)) && G[c.id] !== CRh(c))
      .slice(0, 100)
      .map(CRw),
    d: Object.keys(X)
      .filter(i => !X[i])
      .slice(0, 300),
    n: CRnm(),
  };
}
/* the server's answer to q = CRq(): what it has now */
async function CRok(q, r) {
  if (!Array.isArray(r.cl)) return;
  const G = JRl("tb_crg", {}),
    S = new Set(r.cl.map(x => x && x.ci)),
    D = new Set(Array.isArray(r.clx) ? r.clx : []),
    ID = CRid(),
    T = CRq._t || (CRq._t = {});
  q.s.forEach(x => {
    delete G[x.ci];
    T[x.ci] = G[x.ci] = CkH(x);
  });
  q.d.forEach(i => (T[i] = 0));
  /* neither stored nor deleted there (cleaned after 180 days, refused): sent again at the next look */
  Object.keys(G).forEach(i => S.has(i) || (D.has(i) && CiI(i)) || delete G[i]);
  const K = Object.keys(G);
  K.slice(0, Math.max(0, K.length - 500)).forEach(i => delete G[i]);
  JRs("tb_crg", G);
  /* a number joined to another card: not a lost one */
  const J = r.cl.filter(x => x && !CiI(x.ci) && ID.has(x.ci)).map(x => x.ci);
  J.length && CRdel(J);
  /* cards of a name he has deleted here: the list is read from the cloud first, a card made on his other device is not lost. No cloud now → at the next look (CRls keeps them out) */
  const NM = () => r.cl.filter(x => x && !CRid().has(x.ci) && CRby(x, q.n)).map(x => x.ci);
  if (q.n.length && (!NM().length || (await CRcl()))) {
    CRdel(NM());
    q.n.forEach(n => CRdel._n.delete(n));
    JRs(
      "tb_crd",
      JRl("tb_crd", []).filter(n => !q.n.includes(n)),
    );
  }
  const X = CRx();
  q.d.forEach(i => D.has(i) && (X[i] = 1));
  CRxs(X);
  CRrm(D);
}
/* the list of clients here = the one in the cloud */
async function CRcl() {
  if (!se) return !0;
  await CqL(1);
  const s = await $s(["cl"]);
  return !!s && !xe.cl && SySame("cl", String(s.cl || ""));
}
/* all this phone has under a client, except workouts and reports: changed since the card was put back = he uses it */
const CRst = c => {
  const L = O => {
    const k = O && typeof O == "object" && Object.keys(O).find(k => I(k, c.n));
    return k ? O[k] : 0;
  };
  /* set by the app itself: shl (the access is linked), sno */
  const { at, shl, sno, ...x } = c;
  return CkH([x, L(rt), L(WL), L(CLB), ((o.mp && o.mp.list) || []).filter(m => m && I(m.who, c.n)).length]);
};
/* the app itself changes the measurements of client n (his access copy, MSy): not a use by the coach → a function to call after the change */
function CRkp(n) {
  const c = CiC0(n),
    b = c && JRl("tb_crb", {})[c.id];
  if (!Array.isArray(b) || b[1] !== CRst(c)) return () => 0;
  return () => JRs("tb_crb", Object.assign(JRl("tb_crb", {}), { [c.id]: [b[0], CRst(c)] }));
}
/* a card put back here whose delete on the coach's other device reached the server later: gone again with the workouts put back, unless he has used it since */
function CRrm(D) {
  const B = JRl("tb_crb", {}),
    T = JRl("tb_pgi", {}),
    R = [];
  for (const i of Object.keys(B)) {
    const c = CiI(i);
    if (!c) {
      D.has(i) && delete B[i];
      continue;
    }
    if (!D.has(i)) continue;
    const P = o.plans.filter(p => p.who != null && I(p.who, c.n));
    const b = B[i];
    delete B[i];
    /* the coach has another card of this name: the workouts are left to it */
    const T2 = o.cl.some(x => x !== c && (I(x.n, c.n) || (x.cx || []).includes(i)));
    if (
      !T2 &&
      (!Array.isArray(b) ||
        b[1] !== CRst(c) ||
        P.some(p => (T[p.id] || [])[4] !== JPh(p) || p.done || p.st === "done" || p.chg || JRop(p)) ||
        o.reps.some(r => I(Qt(r), c.n)))
    )
      continue;
    R.push(c);
    if (T2) continue;
    o.plans = o.plans.filter(p => !P.includes(p));
    /* as cldel: a name left there would stay in the list of clients */
    const K = rt && Object.keys(rt).find(k => I(k, c.n));
    K && (delete rt[K], js());
  }
  JRs("tb_crb", B);
  if (!R.length) return;
  CRdel(R.map(c => c.id));
  o.cl = o.cl.filter(c => !R.includes(c));
  (an(), jt(), JCui(""));
}
/* something the server has not been asked yet in this session: what it refused waits for the usual look (JPr) */
const CRnw = q => {
  const T = CRq._t || {};
  return q.s.some(x => T[x.ci] !== CkH(x)) || q.d.some(i => T[i] !== 0);
};
/* a change of a card (an): to the server in 5 s, a delete (go) at once, not at the next look in 2 min */
function CRch(go) {
  if (o.demo || !CiRd || (CRch._t && !go)) return;
  clearTimeout(CRch._t);
  CRch._t = setTimeout(
    () => {
      CRch._t = 0;
      if (JCsy._b) return go ? setTimeout(() => CRch(1), 1500) : CRch();
      try {
        const q = CRq();
        (go || CRnw(q)) && JCsy._t && JCsy().catch(ErB);
      } catch (e) {
        ErB(e);
      }
    },
    go ? 50 : 5e3,
  );
}
const CRls = L => {
  const X = CRx(),
    N = CRnm(),
    ID = CRid();
  return L.filter(r => r && CiV0(r.ci) && typeof r.n == "string" && r.n.trim() && !ID.has(r.ci) && X[r.ci] == null && !CRby(r, N));
};
/* L = the server's cards; before JCsy reads the programs: a card put back brings its workouts in the same way as before */
async function CRgo(L) {
  if (!Array.isArray(L) || o.demo || !CiRd) return;
  let M = CRls(L);
  const now = Date.now();
  for (const i in CRm) M.some(r => r.ci === i) || delete CRm[i];
  if (!M.length) return;
  M.forEach(r => (CRm[r.ci] = CRm[r.ci] || now));
  if (M.some(r => now - CRm[r.ci] < 15e3)) {
    /* the other device may have deleted it a moment ago */
    CqL(1).catch(ErB);
    clearTimeout(CRgo._t);
    CRgo._t = setTimeout(() => JCsy().catch(ErB), 2e4);
    return;
  }
  if (!(await CRcl())) return;
  M = CRls(L);
  const N = [],
    J = [];
  o.cl = o.cl || [];
  for (const r of M) {
    const x = CiIn(r.x),
      t = /^[A-Za-z0-9]{8,24}$/.test(String(r.t || "")) ? String(r.t) : "",
      u = ga(r.u || "");
    let n = r.n.trim().slice(0, 40),
      c = CiC0(n);
    /* typed again after the loss: one person, unless the username or the access says otherwise */
    if (c && !((c.sh && t && c.sh !== t) || (ga(c.un || c.u) && u && ga(c.un || c.u).toLowerCase() !== u.toLowerCase()))) {
      const A = [...new Set([...(Array.isArray(c.cx) ? c.cx : []), ...x, r.ci])].filter(i => i !== c.id);
      c.cx = A.slice(-5);
      J.push(...A.slice(0, -5));
      t && !c.sh && (c.sh = t);
      u && !c.un && !c.u && (c.un = u);
      r.v || delete c.v;
      J.push(r.ci);
    } else {
      if (c) {
        let j = 2;
        while (CiC0(n + " (" + j + ")")) j++;
        n += " (" + j + ")";
      }
      c = { n, at: now, id: r.ci };
      x.length && (c.cx = x);
      u && (c.un = u);
      t && (c.sh = t);
      r.v && (c.v = 1);
      o.cl.push(c);
      r.v || N.push(n);
    }
    delete CRm[r.ci];
  }
  J.length && CRdel(J);
  {
    const B = JRl("tb_crb", {});
    M.forEach(r => {
      const c = CiI(r.ci);
      c && (B[r.ci] = [now, CRst(c)]);
    });
    const K = Object.keys(B);
    K.slice(0, Math.max(0, K.length - 100)).forEach(i => delete B[i]);
    JRs("tb_crb", B);
  }
  an();
  ErR("cards-lost restored " + M.filter(r => CiI(r.ci)).length + " of " + M.length, "");
  N.length && tt(a("Восстановлено клиентов: ") + N.length);
  JCui("");
}
