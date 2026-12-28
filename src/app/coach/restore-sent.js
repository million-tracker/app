/* 26.12 (owner: «отправленные клиентке тренировки, которые не были выполнены, снова пропали»): sent workouts that are gone from the coach's list come back by themselves.
   The list of plans can lose them in ways this phone cannot see: another device of the coach with an older app version (or with an older list) writes its list over ours, two windows of the app
   are open on one phone, the phone drops its memory before CloudStorage has confirmed the write. The merge (merge.js) then takes the missing record for one deleted on another device.
   The server's program journal knows better: the coach's own delete is written there (JPdel → del, c.x). So a workout that lives in the journal, was not deleted by the coach and is not in the list = lost.
   JCsy reads the programs (also those without a single workout left here, JRls) → JRgo compares → seen missing twice, ≥15 s apart, with the list of plans re-read from the cloud → the workout is put back.
   Not brought back: deleted here (JRdel, JPdg, DXg) or on another device (c.x), done, older than 14 days, a client who is not in the list any more, a day where the client already has a workout.
   Phone only: tb_pgz {program id: [n, last live date]} ≤150 (finished programs are not read again), tb_pgx = ids deleted ≤300, tb_pgi {plan id: [done, gen, gd, gk, put back]} ≤1000 = what the journal does not hold,
   tb_lkt [[id, ms]] = plans without a link on the server ≤200, asked again in a day. docs/zones/coach-client.md «Lost sent workouts» */
const JRl = (k, d) => {
    let v = null;
    try {
      v = zt(localStorage.getItem(k), null);
    } catch (e) {
      ErB(e);
    }
    return v && typeof v == "object" && Array.isArray(v) === Array.isArray(d) ? v : d;
  },
  JRs = (k, v) => {
    try {
      LsW(k, JSON.stringify(v));
    } catch (e) {
      ErB(e);
    }
  },
  /* workouts seen missing: {id: ms of the first time} */
  JRm = {},
  /* {program id: [n, last date of a workout not deleted and not done]} from the server (27.12): a program with nothing ahead is not read. JRd._w = workouts deleted in one of two programs, JRd._ok = the server gave the dates */
  JRd = {},
  /* a report without the id of the plan (a workout run on the coach's phone) goes by the day and the name, as Wc does */
  JRnm = t =>
    String(t || "")
      .trim()
      .toLowerCase()
      .slice(0, 40),
  JRlo = () => q(dt(new Date(), -14)),
  /* does this phone have clients whose programs may be on the server */
  JRon = () => !o.demo && (o.cl || []).some(c => c && CiV0(c.id));
let JRt = 0;
/* the answer of /api/pg/list: an old server has no ld → everything is read, as before */
function JRld(r) {
  if (!Array.isArray(r.dw)) return;
  JRd._ok = Date.now();
  JRd._w = r.dw.map(String);
  for (const h of r.list) h && h.me === "c" && typeof h.ld == "string" && (JRd[h.id] = [+h.n || 0, h.ld]);
}
/* the dates are asked for at the start, every 10 minutes and while something is missing: a program outside the first 100 comes only with them */
const JRaq = () => !o.demo && (!JRd._ok || Date.now() - JRd._ok > 6e5 || Object.keys(JRm).length > 0);
/* the program has nothing that can be lost */
const JRno = (i, h) => (h ? !!JRd[i] && JRd[i][0] === (+h.n || 0) && JRd[i][1] < JRlo() : !!JRd._ok);
/* programs still waiting for their turn do not hold the search when they have nothing ahead (27.12: with 70 programs the workouts came back in 2.5 minutes) */
const JRrd = H => [...JCur].every(i => JRno(i, H[i]));
/* sent workouts of this client are missing and are being put back: said for 2 minutes, without the cloud or the journal it can take longer */
const JRpn = t => Object.values(JRm).some(x => I(x[1], t) && Date.now() - x[0] < 12e4);
/* the coach deletes workouts: remembered here until the journal has it, and for a workout without a link to the journal */
function JRdel(PL) {
  const L = PL.filter(p => p && p.who != null && p.id).map(p => String(p.id));
  L.length && JRs("tb_pgx", [...new Set([...JRl("tb_pgx", []), ...L])].slice(-300));
}
/* every save of the plans (jt): what only this list knows about sent workouts. Done by the coach (his own ✓ or a workout he ran) → not «lost»; gen / gd / gk → a new program still replaces a workout put back */
function JRre() {
  if (o.demo || !Array.isArray(o.plans)) return;
  const T = JRl("tb_pgi", {}),
    lo = JRlo();
  let ch = 0;
  for (const p of o.plans) {
    if (!p || p.who == null || !p.id || !p.sent || p.date < lo) continue;
    const u = Array.isArray(T[p.id]) ? T[p.id] : [],
      /* put back by «Найти потерянные планы» without the program: the remembered one stays */
      g = p.gen || !u[1] ? [p.gen || 0, p.gd == null ? -1 : p.gd, p.gk || 0] : u.slice(1, 4),
      v = [p.done || p.st === "done" ? 1 : 0, ...g, u[4] || 0];
    JSON.stringify(T[p.id]) !== JSON.stringify(v) && (delete T[p.id], (T[p.id] = v), (ch = 1));
  }
  if (!ch) return;
  const K = Object.keys(T);
  K.slice(0, Math.max(0, K.length - 1e3)).forEach(k => delete T[k]);
  JRs("tb_pgi", T);
}
const JRgen = (p, T) => {
  const v = T[p.id];
  !p.gen && Array.isArray(v) && v[1] && ((p.gen = v[1]), v[2] >= 0 && (p.gd = v[2]), v[3] && (p.gk = v[3]));
};
/* programs of my clients that have no workout in the list: → ids to read. H = {id: head} of /api/pg/list */
function JRls(H, ids) {
  if (o.demo) return [];
  const Z = JRl("tb_pgz", {}),
    lo = JRlo();
  return Object.keys(H).filter(i => {
    const h = H[i],
      z = Z[i],
      n = +h.n || 0;
    if (ids.has(i) || !h.st || !CiFi(h.ci) || (JCs[i] ? JCs[i].n >= n : JRno(i, h))) return !1;
    return !(Array.isArray(z) && z[0] === n && z[1] < lo);
  });
}
/* open in the editor or being trained now */
const JRop = p => !!((o.pe && o.pe.id === p.id) || (o.act && (o.act.wpid === p.id || o.act.pid === p.id)));
/* the coach has not changed this workout in the journal since the program was put there */
const JRnw = x => !!x.c && Array.isArray(x.c.n) && x.c.n[0] === 1 && x.c.n[1] === 1 && !x.c.n[2];
/* and this phone sent or changed it after the program was put there: its version is the later one. An older copy of the list is not (it was sent before) */
const JRlt = (p, x, h) => JRnw(x) && +h.cr > 0 && Math.max(p.auto || 0, p.sent > 1 ? p.sent : 0) > h.cr * 1e3;
/* every program is read: which workouts are lost */
function JRfind(H) {
  const X = new Set([...DXg(), ...JRl("tb_pgx", []), ...JPdg().map(x => x[1]), ...(JRd._w || [])].map(String)),
    lo = JRlo(),
    Z = JRl("tb_pgz", {}),
    IN = new Map(o.plans.map(p => [p.id, p])),
    T = JRl("tb_pgi", {}),
    F = new Map(),
    LK = [],
    RM = [],
    DL = [],
    CX = [],
    XD = new Set(JRl("tb_pgx", []).map(String));
  for (const i in H) JCs[i] && Object.values(JCs[i].r).forEach(x => x.c && x.c.x && (X.add(x.w), String(x.d) >= lo && CX.push(x.w)));
  /* a workout can be in two programs: the one where it was deleted is not read after a restart */
  if (CX.length) {
    const D = JRl("tb_pgx", []);
    CX.some(w => !D.includes(w)) && JRs("tb_pgx", [...new Set([...D, ...CX])].slice(-300));
    /* put back before the delete of the other device reached the journal, not touched since */
    CX.forEach(w => {
      const p = IN.get(w);
      p && (T[w] || [])[4] && !p.done && p.st !== "done" && !p.chg && !JRop(p) && JPl(p) && !JPdd(p) && p.pg.h === JPh(p) && RM.push(p);
    });
  }
  {
    /* alive in the journal and in the list again (his later change won over the delete) → not deleted any more */
    const D = JRl("tb_pgx", []),
      L = new Set();
    for (const i in H) JCs[i] && Object.values(JCs[i].r).forEach(x => x.c && !x.c.x && IN.has(x.w) && !CX.includes(x.w) && L.add(x.w));
    D.some(w => L.has(w)) &&
      JRs(
        "tb_pgx",
        D.filter(w => !L.has(w)),
      );
  }
  for (const i in H) {
    const g = JCs[i],
      h = H[i];
    /* read before its last change: what is deleted or done there is not known here yet */
    if (!g || g.n < (+h.n || 0)) continue;
    const V = Object.values(g.r).filter(x => x.c && !x.c.x && !(x.k && x.k.dn) && /^\d{4}-\d{2}-\d{2}$/.test(String(x.d)));
    Z[i] = [g.n, V.reduce((m, x) => (x.d > m ? x.d : m), "")];
    const c = h.st && g.ck && CiFi(h.ci);
    if (!c) continue;
    for (const x of V) {
      const p = IN.get(x.w);
      /* deleted here before the answer of its first put came (28.12): the link to the journal was not known then, so the delete goes now. Changed there since the put = somebody put it back: not touched */
      !p && XD.has(x.w) && JRnw(x) && !JPdg().some(d => d[0] === i && d[1] === x.w) && DL.push([i, x.w, +x.v || 1, Date.now()]);
      if (X.has(x.w)) continue;
      if (p) {
        /* put back by «Найти потерянные планы»: there, but without the link */
        !p.pg && p.who != null && I(p.who, c.n) && p.sent && !p.done && LK.push([p, x, h]);
        continue;
      }
      if (
        x.d < lo ||
        (T[x.w] || [])[0] ||
        o.reps.some(r => r.pid === x.w || (r.d === x.d && I(Qt(r), c.n) && JRnm(r.n) === JRnm((JKit(x, "", x.d, x.c.b || x.b) || {}).n))) ||
        (o.act && o.act.pid === x.w) ||
        o.plans.some(u => u.date === x.d && u.who != null && I(u.who, c.n))
      )
        continue;
      const f = F.get(x.w);
      (!f || (+f.h.n || 0) < (+h.n || 0)) && F.set(x.w, { x, h, c });
    }
  }
  const K = Object.keys(Z);
  K.slice(0, Math.max(0, K.length - 150)).forEach(k => delete Z[k]);
  JRs("tb_pgz", Z);
  return { F, LK, RM, DL };
}
const JRpg = (p, x, h, d) => ({
  i: h.id,
  k: JCs[h.id].ck,
  w: p.id,
  c: CiPf(p) || "",
  v: +x.v || 1,
  h: d ? JPh(p, d) : "",
  ...(d ? { d } : {}),
});
/* only the open client card; the main screen may have a field being typed in (SyA waits for that) */
const JRui = () => {
  !w("#sheet").hidden && Jt === "clcard" && o._cln && CdRe();
};
async function JRgo(H) {
  if (JRgo._b || o.demo) return;
  JRgo._b = 1;
  try {
    let { F, LK, RM, DL } = JRfind(H);
    if (DL.length) {
      JPds([...JPdg(), ...DL].slice(-500));
      JPdq().catch(ErB);
    }
    const now = Date.now();
    const p0 = Object.keys(JRm).length;
    for (const w in JRm) F.has(w) || delete JRm[w];
    for (const [w, f] of F) JRm[w] = [JRm[w] ? JRm[w][0] : now, f.c.n];
    p0 !== Object.keys(JRm).length && (JRui(), setTimeout(JRui, 121e3));
    if (F.size && [...F.keys()].some(w => now - JRm[w][0] < 15e3)) {
      /* the other device may have deleted them a moment ago, or its list with them has not come here yet: once more in 20 s */
      CqL(1).catch(ErB);
      clearTimeout(JRt);
      JRt = setTimeout(() => JCsy().catch(ErB), 2e4);
      F = new Map();
    }
    if (F.size && se) {
      await CqL(1);
      const s = await $s(["plans"]);
      /* another device's list is in the cloud, not joined here yet: the next time. 27.12: an own write that is still running or refused (the cloud holds what this phone knows) does not stop the search any more:
         with a store that refuses every write it never came to it */
      if (!s || !SySame("plans", String(s.plans || ""))) F = new Map();
      else ({ F, LK, RM } = JRfind(H));
    }
    ({ LK, RM } = JRfind(H));
    const N = [],
      T = JRl("tb_pgi", {});
    for (const { x, h, c } of F.values()) {
      const it = JKit(x, "", x.d, (x.c && x.c.b) || x.b);
      if (!it || o.plans.some(u => u.id === x.w || (u.date === x.d && u.who != null && I(u.who, c.n)))) continue;
      const p = { id: x.w, date: x.d, name: it.n, items: tc(it), who: c.n, cid: c.id, sent: (+h.cr || +h.at || 0) * 1e3 || Date.now() };
      x.c.d && x.c.d !== x.d && Object.assign(p, { cmf: x.c.d, cmv: Date.now(), cmfa: 0 });
      p.pg = JRpg(p, x, h, p.date);
      JRgen(p, T);
      delete JRm[x.w];
      o.plans.push(p);
      N.push(p);
    }
    if (N.length) {
      /* the last one: as it was put back (CRrm compares) */
      N.forEach(p => (T[p.id] = [0, p.gen || 0, p.gd == null ? -1 : p.gd, p.gk || 0, JPh(p)]));
      JRs("tb_pgi", T);
    }
    let ch = N.length + RM.length;
    /* in two programs (sent again before the first answer): the later one */ LK.sort((y, z) => (+z[2].cr || 0) - (+y[2].cr || 0));
    RM.length && (o.plans = o.plans.filter(p => !RM.includes(p)));
    for (const [p, x, h] of LK)
      if (!p.pg && !JRop(p) && o.plans.includes(p)) {
        /* 28.12: the answer of /api/pg/put was lost, so later changes of the coach went only by the link and the journal has the first version: this phone is right, the difference goes to the journal (JPsy).
           Before, the first version came back here and then to the client. An unsent change (chg) goes the same way; otherwise (the journal was changed since the put) this can be an older copy: the server's version is taken */
        if (x.c && p.date === x.d && JSON.stringify(JPb(p)) === JSON.stringify(x.c.b)) {
          /* nothing differs: only the link */ p.pg = JRpg(p, x, h, p.date);
          JRgen(p, T);
          ch = 1;
          continue;
        }
        const it = p.chg || JRlt(p, x, h) ? null : JKit(x, "", x.d, (x.c && x.c.b) || x.b);
        if (!p.chg && !JRlt(p, x, h) && !it) continue;
        if (it) {
          if (p.date !== x.d && o.plans.some(u => u !== p && u.date === x.d && u.who != null && I(u.who, p.who))) continue;
          const b0 = JSON.stringify(JPb(p));
          Object.assign(p, { date: x.d, name: it.n, items: tc(it) });
          x.c && x.c.d && x.c.d !== x.d && !p.cmf && Object.assign(p, { cmf: x.c.d, cmv: Date.now(), cmfa: 0 });
          /* the link may hold the older copy too: ChgR sends it */
          JSON.stringify(JPb(p)) !== b0 && (p.chg = Date.now());
          p.pg = JRpg(p, x, h, p.date);
        } else {
          const cd = (x.c && x.c.d) || x.d;
          p.pg = { ...JRpg(p, x, h), d: cd };
          /* the client has moved it too: whose move is later is decided after a fresh read of the journal with its times (JPfd → JCap) */
          x.k && x.k.d && x.k.d !== p.date && cd !== p.date && ((p.cmv = p.cmv || p.chg || p.auto || 1), delete JCs[h.id]);
        }
        JRgen(p, T);
        ch = 1;
      }
    if (ch) {
      (He(), o.plans.sort((p, u) => (p.date < u.date ? -1 : 1)), jt());
      N.length &&
        (ErR("plans-lost restored " + N.length + (xe.plans || CqH("plans") ? " cloud refuses " + CsWE : ""), ""),
        tt(a("Восстановлено планов: ") + N.length),
        JRui(),
        w("#sheet").hidden && SyA());
      RM.length && !N.length && (JRui(), w("#sheet").hidden && SyA());
    }
    await JRlk();
  } catch (e) {
    ErB(e);
  } finally {
    JRgo._b = 0;
  }
}
/* sent workouts without the link they went by (put back here or by «Найти потерянные планы»): the link and the revision come from the server, or a later change of the coach would not reach the client. Not found → again in a day */
async function JRlk() {
  const T = JRl("tb_lkt", []).filter(x => Array.isArray(x) && Date.now() - x[1] < 864e5),
    lo = JRlo(),
    P = o.plans.filter(p => p.who != null && p.sent && !p.done && p.date >= lo && !LkA(p).length && !T.some(x => x[0] === p.id));
  if (!P.length) return;
  const r = await _t("/api/mplan/mine", {}).catch(() => null);
  if (!r || !Array.isArray(r.list)) return;
  let ch = 0;
  for (const m of r.list.slice().sort((x, z) => (+z.at || 0) - (+x.at || 0))) {
    const w = m && m.plan && m.plan.w;
    if (typeof w != "string" || !/^[A-Za-z0-9]{6,16}$/.test(String(m.id))) continue;
    const u = await Hn(w[0] === "W" ? w.slice(1) : w).catch(() => null);
    for (const x of w[0] === "W" ? (u && Array.isArray(u.wk) ? u.wk : []) : [u]) {
      const p = x && P.find(p => p.id === x.id);
      if (!p || LkA(p).length || !o.plans.includes(p)) continue;
      p[w[0] === "W" ? "wsid" : "sid"] = m.id;
      +x.rv > (+p.rv || 0) && ((p.rv = +x.rv), (p.rvh = Js(JSON.stringify([x.d, x.n, x.i, x.lb || []]))));
      ch = 1;
    }
  }
  JRs("tb_lkt", [...T, ...P.filter(p => !LkA(p).length).map(p => [p.id, Date.now()])].slice(-200));
  ch && jt();
}
