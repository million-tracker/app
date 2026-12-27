/* 27.12: a client's card that is gone from the coach's list comes back by itself (before: restore-sent.js brought back only the workouts of a client who is still in the list; a card made and lost
   before the cloud had it took the workouts with it, and the same name typed again is a new number).
   The server keeps the coach's cards: number, name, @username, access token, former numbers (api pg_cl, inside /api/pg/list and /api/pg/put, field cl). Only clients the server knows anyway
   (a sent program, open access, booking); notes, payments and measurements are not sent. A card that is on the server and not in the list = lost; the coach's own delete is written there (d) and never comes back.
   Missing twice, ≥15 s apart, with the list of clients re-read from the cloud → the card is put back with the same number, then JRgo puts back its workouts. A card with the same name typed again
   takes the old number (cx) instead of a second card. Phone only: tb_crg {number: hash of what the server has} ≤500, tb_crx {number: 1 = the server knows it was deleted, 0 = not yet} ≤400.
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
  CRh = c => CkH(CRw(c)),
  /* every number the list knows: cards and the numbers joined to them */
  CRid = () => new Set((o.cl || []).flatMap(c => (c ? [c.id, ...(Array.isArray(c.cx) ? c.cx : [])] : []))),
  /* does this phone have cards to compare: also when the whole list is gone */
  CRon = () =>
    !o.demo &&
    (JRon() ||
      o.home === "coach" ||
      (K.ready && (K.owner || de("coach") || K.ct)) ||
      Object.keys(JRl("tb_crg", {})).length > 0 ||
      Object.values(JRl("tb_crx", {})).includes(0));
/* deleted by the coach, or joined to another card: its number is not a lost card any more */
function CRdel(L) {
  if (o.demo) return;
  const X = JRl("tb_crx", {});
  L.filter(CiV0).forEach(i => X[i] || (X[i] = 0));
  const K = Object.keys(X);
  K.slice(0, Math.max(0, K.length - 400)).forEach(i => delete X[i]);
  JRs("tb_crx", X);
}
/* what the server does not have yet: H = heads of /api/pg/list of the last look (programs sent before 27.12) */
function CRq(H) {
  const G = JRl("tb_crg", {}),
    X = JRl("tb_crx", {}),
    PC = new Set(Object.values(H || CRq._h || {}).map(h => h.ci)),
    ID = CRid();
  (o.plans || []).forEach(p => p && p.who != null && p.sent && p.cid && PC.add(p.cid));
  H && (CRq._h = H);
  /* joined by hand to another card (clmergego, «Це хтось із них?») */
  const J = Object.keys(G).filter(i => ID.has(i) && !CiI(i) && X[i] == null);
  J.length && (CRdel(J), J.forEach(i => (X[i] = 0)));
  return {
    s: (o.cl || [])
      .filter(c => c && CiV0(c.id) && X[c.id] == null && !_i(c.n) && (c.sh || c.bk || G[c.id] || PC.has(c.id)) && G[c.id] !== CRh(c))
      .slice(0, 100)
      .map(CRw),
    d: Object.keys(X)
      .filter(i => !X[i])
      .slice(0, 300),
  };
}
/* the server's answer to q = CRq(): what it has now */
function CRok(q, r) {
  if (!Array.isArray(r.cl)) return;
  const G = JRl("tb_crg", {}),
    X = JRl("tb_crx", {}),
    S = new Set(r.cl.map(x => x && x.ci)),
    D = new Set(Array.isArray(r.clx) ? r.clx : []);
  q.s.forEach(x => {
    delete G[x.ci];
    G[x.ci] = CkH(x);
  });
  /* neither stored nor deleted there (cleaned after 180 days): sent again */
  Object.keys(G).forEach(i => S.has(i) || (D.has(i) && CiI(i)) || delete G[i]);
  q.d.forEach(i => D.has(i) && (X[i] = 1));
  const K = Object.keys(G);
  K.slice(0, Math.max(0, K.length - 500)).forEach(i => delete G[i]);
  JRs("tb_crg", G);
  JRs("tb_crx", X);
}
/* a change of a card (an): to the server in 5 s, a delete (go) at once, not at the next look in 2 min */
function CRch(go) {
  if (o.demo || !CiRd || (CRch._t && !go)) return;
  clearTimeout(CRch._t);
  CRch._t = setTimeout(
    () => {
      CRch._t = 0;
      if (JCsy._b) return CRch();
      try {
        const q = CRq();
        (q.s.length || q.d.length) && JCsy._t && JCsy().catch(ErB);
      } catch (e) {
        ErB(e);
      }
    },
    go ? 50 : 5e3,
  );
}
const CRls = L => {
  const X = JRl("tb_crx", {}),
    ID = CRid();
  return L.filter(r => r && CiV0(r.ci) && typeof r.n == "string" && r.n.trim() && !ID.has(r.ci) && X[r.ci] == null);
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
  if (se) {
    await CqL(1);
    const s = await $s(["cl"]);
    if (!s || xe.cl || !SySame("cl", String(s.cl || ""))) return;
    M = CRls(L);
  }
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
      c.cx = [...new Set([...(Array.isArray(c.cx) ? c.cx : []), ...x, r.ci])].filter(i => i !== c.id).slice(-5);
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
  an();
  ErR("cards-lost restored " + (M.length - J.length) + " joined " + J.length, "");
  N.length && tt(a("Восстановлено клиентов: ") + N.length);
  JCui("");
}
