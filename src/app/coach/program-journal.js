/* Rebuild step 3, part 2 (19.12, api docs/sync-design.md): the coach's client program goes ALSO to the server journal /api/pg/* — next to the old way
   (mp: link + inbox + /api/mplan/upd), which stays as it was, waits for it at most 1.5 s (JPw) and never sees its errors. Clients do not read it yet (part 3).
   Plan field pg = {i: program id, k: claim key, w: plan id it was made for (a copy with another id is not linked), c: cid of the client ("" = none),
   v: version of this workout on the server (base of an edit; 0 = not on the server yet → add), h: hash of date + body last written (JPh)}.
   d = the date both sides agree on (22.12): p.date ≠ pg.d = the coach moved the workout and the server does not know it yet (JPdd). Only then his date is sent; a changed comment / set goes without the date, so it never undoes a client's move.
   Wi puts pg "<i>.<k>" into every sent item (older clients drop it in Ro; part 3: claim). Deleted workouts wait in localStorage.tb_pgd [[i, w, v, ms]] ≤500, 30 days (JPdel / JPdq, 23.12).
   404 (old server) / 503 (D1 off) → off for the session; no network / timeout → off for 5 min; 429 → 1 min. Nothing is shown to the person; only an error in the code itself goes to ErR (ErB, 23.12). */
let JPoff = 0;
function JPok(g) {
  return (
    !!g &&
    typeof g == "object" &&
    !Array.isArray(g) &&
    /^[A-Za-z0-9]{12}$/.test(String(g.i)) &&
    /^[A-Za-z0-9]{4,24}$/.test(String(g.k)) &&
    typeof g.w == "string" &&
    (g.c == null || typeof g.c == "string") &&
    (g.h == null || typeof g.h == "string") &&
    (g.d == null || /^\d{4}-\d{2}-\d{2}$/.test(String(g.d))) &&
    Number.isInteger(g.v) &&
    g.v >= 0
  );
}
const JPl = p =>
    !!(p && p.who != null && String(p.who).trim() && JPok(p.pg) && p.pg.w === p.id && (!p.pg.c || !CiPf(p) || p.pg.c === CiPf(p))),
  JPb = p => {
    const w = Wi0(p),
      b = { n: w.n, i: w.i };
    w.lb && (b.lb = w.lb);
    return b;
  },
  JPh = (p, d) => Js(JSON.stringify([d || p.date, JPb(p)])),
  /* the coach's own date is not on the server yet; a link made before 22.12 has no d: any unsent change counts, as before */
  JPdd = p => (p.pg.d ? p.date !== p.pg.d : p.pg.h !== JPh(p)),
  JPfit = p =>
    !!p &&
    /^[A-Za-z0-9_-]{1,24}$/.test(String(p.id || "")) &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(p.date)) &&
    Array.isArray(p.items) &&
    p.items.length <= 20 &&
    JSON.stringify(JPb(p)).length <= 6e3,
  JPqi = () => "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
  JPw = (who, L) => Promise.race([JPsend(who, L).catch(ErB), new Promise(f => setTimeout(f, 1500))]);
async function JPq(path, body, ms) {
  if (!Ot || !ht || JPoff > Date.now()) return null;
  /* reads of the last 62 s, as the coach and as the client together: JCsy keeps to them (server: 60 requests a minute) */
  path === "/api/pg/get" && (JCsy._g = (JCsy._g || []).filter(t => Date.now() - t < 62e3)).push(Date.now());
  try {
    /* 23.12: the time limit covers the answer's body too, or a stalled body kept JPsy / JPdq busy until a restart */
    const [n, d] = await Promise.race([
      fetch(Ot.replace(/\/$/, "") + path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.assign({ initData: B.initData }, body || {})),
      }).then(async x => [x, x.ok ? await x.json() : await x.json().catch(() => null)]),
      new Promise((s, j) => setTimeout(() => j(new Error("timeout")), ms || 8e3)),
    ]);
    if (n.ok) return d;
    const c = n.status,
      e = String((d && d.error) || "");
    /* 20.12: 503 busy (D1 write race) = 1 min, 503 off / 404 = the whole session */ c === 404 || (c === 503 && e !== "busy")
      ? (JPoff = 1 / 0)
      : (c === 503 || c === 429) && (JPoff = Date.now() + 6e4);
    return c === 400 || c === 403 ? { err: c, e } : null;
  } catch {
    JPoff = Date.now() + 3e5;
    return null;
  }
}
/* a send (GSP / wksend / psend): workouts already linked → their program (changes go as edits, a new workout of the same send is added to it); none linked → a new program */
async function JPsend(who, L) {
  if (!Ot || !ht || JPoff > Date.now() || !String(who || "").trim()) return;
  L = L.filter(p => p && I(p.who, who) && !p.done && JPfit(p));
  if (!L.length) return;
  const own = L.filter(JPl);
  if (!own.length) return JPput(who, L);
  const n = {};
  own.forEach(p => (n[p.pg.i] = (n[p.pg.i] || 0) + 1));
  const t = own.find(p => p.pg.i === Object.keys(n).sort((x, y) => n[y] - n[x])[0]).pg;
  L.forEach(p => {
    JPl(p) || (p.pg = { i: t.i, k: t.k, w: p.id, c: CiPf(p) || "", v: 0, h: "" });
  });
  JPsy(L).catch(ErB);
}
async function JPput(who, L) {
  const PF = JPput._p || (JPput._p = new Set());
  L = L.filter(p => !PF.has(p.id));
  if (!L.length) return;
  L.forEach(p => PF.add(p.id));
  try {
    return await JPput0(who, L);
  } finally {
    L.forEach(p => PF.delete(p.id));
    /* deleted while this put was on its way (JPdel had no link yet) → del now */
    const X = L.filter(p => JPdel._f.delete(p.id));
    X.length && JPdel(X);
  }
}
async function JPput0(who, L) {
  const c = (o.cl || []).find(x => I(x.n, who)),
    tok = c && /^[A-Za-z0-9]{8,24}$/.test(String(c.sh || "")) ? c.sh : "",
    un = ga(Ve(who) || (c && c.u) || ""),
    ci = CiPf(L[0]),
    cw = !o.demo && c && c.id === ci && CiV0(ci) && !_i(c.n) ? CRw(c) : null,
    L0 = L.slice(0, 60),
    Hs0 = L0.map(p => JPh(p)),
    Ds0 = L0.map(p => p.date),
    nm = L.length === 1 ? String(L[0].name || "") : L[0].date + " – " + L[L.length - 1].date,
    r = await JPq(
      "/api/pg/put",
      Object.assign(
        { nm: nm.slice(0, 60), c: we(), w: L0.map((p, i) => ({ w: p.id, d: p.date, b: JPb(p), o: i })) },
        CiV0(ci) ? { ci } : {},
        tok ? { tok } : {},
        un ? { un } : {},
        /* the card of this client (restore-cards.js) */ cw ? { cl: cw } : {},
      ),
      15e3,
    );
  if (!r || !r.id || !/^[A-Za-z0-9]{12}$/.test(String(r.id)) || !/^[A-Za-z0-9]{4,24}$/.test(String(r.ck || ""))) return;
  r.cl && cw && JRs("tb_crg", Object.assign(JRl("tb_crg", {}), { [ci]: CkH(cw) }));
  L.forEach((p, j) => {
    p.pg = Object.assign(
      { i: r.id, k: r.ck, w: p.id, c: CiPf(p) || "", v: j < 60 ? 1 : 0, h: j < 60 ? Hs0[j] : "" },
      j < 60 ? { d: Ds0[j] } : {},
    );
  });
  jt();
  L.length > 60 && JPsy(L).catch(ErB);
}
/* the coach moves a workout the client has moved before: his date goes with force and alone, right after a fresh read of the journal (JPsy) */
const JPfd = p => !!(p.pg.v && p.pg.d && p.cmv && JPdd(p));
/* coach changes of linked workouts → /api/pg/edit set/add (base = known version, q = op id); stale (another phone of the coach wrote first) → get, once more; a program the server no longer has → link dropped (the next send makes a new one) */
async function JPsy(P) {
  if (JPsy._b) {
    JPsy._a = 1;
    return;
  }
  JPsy._b = 1;
  let ch = 0;
  try {
    /* JPfd: his date goes with force and alone: for the server the date he sent first is «same» and she would keep hers. Force skips the version check,
       so the journal is read right before it (her later move wins in JCap); no fresh answer → it waits for the next retry */
    const t0 = Date.now(),
      N0 = () => (P || o.plans).filter(p => JPl(p) && !p.done && (!p.pg.v || p.pg.h !== JPh(p) || JPdd(p)));
    N0().some(JPfd) && (await JCsy());
    const fr = (JCsy._ok || 0) >= t0,
      D = N0().filter(p => (fr && !JCur.has(p.pg.i)) || !JPfd(p)),
      G0 = {};
    D.forEach(p => (G0[p.pg.i] = G0[p.pg.i] || []).push(p));
    for (const [id, A0] of Object.entries(G0))
      for (let s = 0; s < A0.length; s += 30) {
        let g = A0.slice(s, s + 30);
        for (let t = 0; t < 2; t++) {
          /* 23.12: a workout deleted meanwhile is not written again: a late set / add would bring it back on the server and then to the client */
          g = g.filter(p => o.plans.some(x => x.id === p.id));
          if (!g.length) break;
          const Hh = g.map(p => JPh(p)),
            Dt0 = g.map(p => p.date),
            DD = g.map(p => !p.pg.v || JPdd(p)),
            FD = g.map(JPfd),
            BC = g.map(p => !!p.pg.d && p.pg.h === JPh(p, p.pg.d)),
            r = await JPq("/api/pg/edit", {
              id,
              ops: g.map((p, j) =>
                p.pg.v
                  ? Object.assign(
                      { op: "set", w: p.id, base: p.pg.v, q: JPqi() },
                      DD[j] ? { d: p.date } : {},
                      FD[j] ? { force: 1 } : { b: JPb(p) },
                    )
                  : { op: "add", w: p.id, d: p.date, b: JPb(p), o: o.plans.indexOf(p), q: JPqi() },
              ),
            });
          if (!r) return;
          if (r.err) {
            o.plans.forEach(p => {
              p.pg && p.pg.i === id && (delete p.pg, (ch = 1));
            });
            break;
          }
          if (!Array.isArray(r.r)) break;
          const again = [];
          let st = 0;
          g.forEach((p, j) => {
            const x = r.r[j] || {};
            if (x.ok) {
              ((p.pg.v = +x.n || p.pg.v || 1), (ch = 1));
              DD[j] && (p.pg.d = Dt0[j]);
              /* the date went alone: the changed sets follow at once */ FD[j] && !BC[j] ? (JPsy._a = 1) : (p.pg.h = Hh[j]);
              return;
            }
            if (x.err === "exists" && x.cur) {
              ((p.pg.v = +x.cur.v || 1), (ch = 1), again.push(p));
              return;
            }
            if (x.err === "none") {
              ((p.pg.v = 0), (ch = 1), again.push(p));
              return;
            }
            if (x.err === "stale") {
              ((st = 1), again.push(p));
              return;
            }
            (p.pg.v ? ((p.pg.h = Hh[j]), DD[j] && (p.pg.d = Dt0[j])) : delete p.pg, (ch = 1));
          });
          if (st && !t) {
            const q = await JPq("/api/pg/get", { id });
            const V = {};
            q && Array.isArray(q.w) && q.w.forEach(x => (V[x.w] = +x.v || 0));
            again.forEach(p => {
              V[p.id] && ((p.pg.v = V[p.id]), (ch = 1));
            });
          }
          g = again;
        }
      }
  } finally {
    JPsy._b = 0;
    ch && jt();
    JPsy._a && ((JPsy._a = 0), setTimeout(() => JPsy().catch(ErB), 500));
    /* deletes wait for the end of the edits */ JPdq().catch(ErB);
  }
}
/* the coach deleted sent workouts (PDel): del in their programs, kept until the server confirmed it.
   23.12: the queue is read again before every write (a delete made during a request was lost), a del never overtakes an edit on its way (it waits for JPsy, or the edit undid it), «stale» stays in the queue with the new base;
   a workout deleted while its first put is on its way waits in JPdel._f (no link yet) */
const JPdg = () => {
    let Q = JPdq._q;
    if (!Q)
      try {
        Q = JSON.parse(localStorage.getItem("tb_pgd") || "[]");
      } catch {}
    return Array.isArray(Q)
      ? Q.filter(
          x =>
            Array.isArray(x) &&
            /^[A-Za-z0-9]{12}$/.test(String(x[0])) &&
            /^[A-Za-z0-9_-]{1,24}$/.test(String(x[1])) &&
            Date.now() - (+x[3] || 0) < 2592e6,
        )
      : [];
  },
  /* storage full → the queue lives in memory until the next successful write */
  JPds = Q => {
    JPdq._q = null;
    try {
      Q.length ? localStorage.setItem("tb_pgd", JSON.stringify(Q)) : localStorage.removeItem("tb_pgd");
    } catch (e) {
      JPdq._q = Q;
      ErB(e);
    }
  };
function JPdel(PL) {
  JRdel(PL);
  const Q = JPdg();
  let ch = 0;
  PL.forEach(p => {
    if (JPl(p)) Q.some(x => x[0] === p.pg.i && x[1] === p.id) || (Q.push([p.pg.i, p.id, p.pg.v, Date.now()]), (ch = 1));
    else JPput._p && JPput._p.has(p.id) && JPdel._f.add(p.id);
  });
  if (!ch) return;
  JPds(Q.slice(-500));
  JPdq().catch(ErB);
}
JPdel._f = new Set();
async function JPdq() {
  if (JPdq._b) {
    JPdq._a = 1;
    return;
  }
  if (JPsy._b || !Ot || !ht || JPoff > Date.now()) return;
  const Q = JPdg(),
    K = x => x[0] + "|" + x[1],
    done = new Set(),
    base = {};
  if (!Q.length) return JPds(Q);
  JPdq._b = 1;
  try {
    for (const id of new Set(Q.map(x => x[0]))) {
      const A0 = Q.filter(x => x[0] === id);
      for (let s = 0; s < A0.length; s += 30) {
        let g = A0.slice(s, s + 30);
        for (let t = 0; t < 2 && g.length; t++) {
          const r = await JPq("/api/pg/edit", {
            id,
            ops: g.map(x => ({ op: "del", w: x[1], base: base[K(x)] || +x[2] || 0, q: JPqi() })),
          });
          if (!r) return;
          /* the program is gone, ended or not his: nothing to delete there */
          if (r.err) {
            A0.forEach(x => done.add(K(x)));
            break;
          }
          if (!Array.isArray(r.r)) break;
          const st = g.filter((x, j) => (r.r[j] || {}).err === "stale");
          g.forEach(x => st.includes(x) || done.add(K(x)));
          g = st;
          if (!g.length) break;
          const q = await JPq("/api/pg/get", { id });
          if (!q || !Array.isArray(q.w)) break;
          q.w.forEach(w => (base[id + "|" + w.w] = +w.v || 0));
        }
      }
    }
  } finally {
    JPdq._b = 0;
    JPds(
      JPdg()
        .filter(x => !done.has(K(x)))
        .map(x => (base[K(x)] ? [x[0], x[1], base[K(x)], x[3]] : x)),
    );
    JPdq._a && ((JPdq._a = 0), setTimeout(() => JPdq().catch(ErB), 500));
  }
}
/* quiet retry next to ChgR: start, return to the app, network back, every 2 min */
function JPr(on) {
  on && JPoff !== 1 / 0 && (JPoff = 0);
  /* links made before 22.12: nothing unsent = the date is agreed (saved with the next change of the plans) */
  (o.plans || []).forEach(p => {
    JPl(p) && p.pg.v && !p.pg.d && p.pg.h === JPh(p) && (p.pg.d = p.date);
  });
  if (!Ot || !ht || JPoff > Date.now()) return;
  JPdq().catch(ErB);
  o.plans && (o.plans.some(JPl) && JPsy().catch(ErB), (o.plans.some(JPl) || CRon()) && JCsy().catch(ErB));
  JKsy().catch(ErB);
}
/* Rebuild step 3, part 4 (20.12, api docs/sync-design.md): the COACH reads the journal of his programs (/api/pg/list → /api/pg/get since, from JPr).
   The client's moves (mv), finished workouts (done) and hidden copies (hide) come from the journal; the coach's calendar takes them like the snapshot moves (PMc: cmf / cmv, toast «{c} перенёс тренировку»),
   also for workouts that only the journal knows (no sid / wsid). A move is taken only while it is the date the client sees (her change is later than the coach's on the server: k.n[0] > c.n[0],
      or a later coach version this phone has lost) and, when the coach's own date is still unsent (JPdd), later than his change (cmv / chg / auto); done → st "done" (as the coach's own ✓) when the coach marked nothing; hide → nothing (as a delete by the client today).
   One rule with the snapshot: a workout whose client moves the journal holds (JCk) takes no pm; while the journal's first answer of the session is on its way, pm waits for linked plans (JCpm) and is applied again after it.
   SrvC skips a linked plan whose date on the server is the client's (JCkd); the coach's own lost dates still come back by its card. Done → also the label «Выполнено» (PRw). State in memory only (JCs {id: {n, r: {w: row}}}); read in portions (JCsy, 23.12); off / old server / no network → JPq, everything as before through pm. Nothing new on screen. */
const JCs = {},
  /* programs that changed (or were never read) and still wait for their turn (JCsy reads in portions): no forced date (JPsy), no older pm (JCpm) until they are read */
  JCur = new Set(),
  JCr = p => {
    if (!JPl(p) || JPoff === 1 / 0 || !JCsy._ok || Date.now() - JCsy._ok > 6e5) return null;
    const g = JCs[p.pg.i];
    return (g && g.r[p.id]) || null;
  },
  JCk = p => {
    const r = JCr(p);
    return !!(r && r.k && Array.isArray(r.k.n) && +r.k.n[0] > 0);
  },
  /* the date on the server is the client's: her move is the last one, or the coach's phone sent the same date back */
  JCkd = p => {
    const r = JCr(p);
    return JCk(p) && r.d === r.k.d;
  },
  JCpm = p =>
    JPl(p) && JPoff !== 1 / 0 && (!!JCsy._b || (!!Ot && !!ht && JPoff === 0 && (!JCsy._t || (JCur.has(p.pg.i) && !JCs[p.pg.i]))) || JCk(p));
/* the coach's own move lost by this phone (an older copy of the plans was opened) after a comment from that copy went to the server (pg.v ≥ c.n): the link in /api/mplan has the old date again, so the card «Newer dates on the server» (SrvC) cannot help.
   The journal still has his date and the client sees it → it comes back and goes to the link too (chg → ChgR). Before such a comment (c.n > pg.v) nothing is done here: the card asks him */
function JCown(p, x) {
  const c = x.c || {},
    d = String(x.d || ""),
    pv = +p.pg.v || 0,
    cn = Array.isArray(c.n) ? +c.n[0] || 0 : 0,
    kn = x.k && Array.isArray(x.k.n) ? +x.k.n[0] || 0 : 0;
  if (
    !p.pg.d ||
    JPdd(p) ||
    x.x ||
    !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
    d !== c.d ||
    p.date === d ||
    (kn && x.k.d === d) ||
    !cn ||
    cn > pv ||
    (+x.v || 0) < pv
  )
    return !1;
  const sy = p.pg.h === JPh(p);
  ((p.date = d), (p.pg.d = d), delete p.cmf, sy && (p.pg.h = JPh(p)), p.sent && (p.chg = Date.now()));
  return !0;
}
function JCap(id, R, EV) {
  const L = {},
    M = [];
  let ch = 0;
  EV.forEach(e => {
    e && e.by === "k" && e.op === "mv" && e.w && e.d && (L[e.w] = e);
  });
  for (const p of o.plans) {
    if (!JPl(p) || p.pg.i !== id || p.done || p.st === "done" || (o.act && o.act.pid === p.id)) continue;
    const x = R[p.id];
    if (!x) continue;
    if (JCown(p, x)) {
      ch = 1;
      continue;
    }
    if (!x.k) continue;
    if (x.k.dn && !p.st) {
      ((p.st = "done"), (ch = 1));
      continue;
    }
    if (x.k.x) continue;
    /* the date the client sees is the one she chose (x.d = k.d). It is taken when
       - the coach's own date is not waiting to be sent (JPdd): then a difference means that this phone lost the date. On 21.12 the coach's phone took three moves, sent them back and then opened an older copy of the plans — the old dates stayed.
         The change numbers prove nothing here: a comment sent from the older copy raises pg.v too;
       - or it is waiting, but she moved last (k.n > c.n, or c.n > pg.v: a later version this phone does not know) and later than he did. The time of his other edits (comment, sets) does not matter: before 22.12 it hid her move for good */
    const e = L[p.id],
      d = String(x.d || ""),
      ms = e && String((e.d || {}).d) === d ? (+e.at || 0) * 1e3 : 0,
      kn = Array.isArray(x.k.n) ? +x.k.n[0] || 0 : 0,
      cn = x.c && Array.isArray(x.c.n) ? +x.c.n[0] || 0 : 0,
      pv = +p.pg.v || 0;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !kn || x.k.d !== d || p.date === d || !pv || (+x.v || 0) < pv) continue;
    if (JPdd(p) && (!(kn > cn || cn > pv) || ms <= Math.max(p.cmv || 0, p.chg || 0, p.auto || 0))) continue;
    const sy = p.pg.h === JPh(p);
    ((p.cmf = p.date),
      (p.date = d),
      (p.cmv = Math.max(ms || Date.now(), p.cmv || 0)),
      (p.cmfa = 0),
      (p.pg.d = d),
      sy && ((p.pg.h = JPh(p)), (p.pg.v = Math.max(pv, +x.v || 0))),
      M.push(p),
      (ch = 1));
  }
  return { ch, M };
}
/* the open client card is drawn again without moving under the finger (25.12, like bug 12.12 in A): the help of the screen stays,
   the button hints come at once, not 60 ms later, then the scroll is put back */
function CdRe() {
  const b = w("#sheetBody"),
    p = w(".panel"),
    y0 = p ? p.scrollTop : 0,
    h = b.querySelector("#helpbox");
  b.innerHTML = sn(o._cln);
  h && b.prepend(h);
  (Hd(b), p && (p.scrollTop = y0));
}
function JCui(who) {
  w("#sheet").hidden ? A() : Jt === "clcard" && o._cln && (!who || I(o._cln, who)) && CdRe();
}
async function JCsy() {
  if (JCsy._b) return JCsy._p;
  const P = (o.plans || []).filter(JPl);
  if ((!P.length && !CRon()) || !Ot || !ht || JPoff > Date.now()) {
    JCsy._t = 1;
    return;
  }
  JCsy._b = 1;
  return (JCsy._p = (async () => {
    let ok = 0;
    const MV = [],
      HD = {}; /* my programs as the coach (restore-sent.js) */
    let ch = 0;
    try {
      const cq = o.demo ? null : CRq(),
        r = await JPq("/api/pg/list", { ...(cq && { cl: { s: cq.s, d: cq.d } }), ...(JRaq() && { ld: JRlo() }) });
      if (!r || !Array.isArray(r.list)) return;
      ok = 1;
      JRld(r);
      /* 23.12: in portions, ≤30 get in any 62 s (server: 60 requests a minute for everything this person does), the rest by a timer. First: his own move waits for the answer (JPsy, force), then programs with workouts ahead, then the newest */
      const ids = new Set(P.map(p => p.pg.i)),
        dy = q(new Date()),
        rk = {},
        N = new Map(),
        X = JCsy._x || (JCsy._x = new Set()),
        LA = JCsy._u || (JCsy._u = {});
      P.forEach(p => {
        const u = !p.done && p.st !== "done",
          k = u && JPfd(p) ? 3 : u && p.date >= dy ? 2 : u ? 1 : 0;
        rk[p.pg.i] = Math.max(rk[p.pg.i] || 0, k);
      });
      r.list.forEach(h => {
        if (!h || h.me !== "c" || !/^[A-Za-z0-9]{12}$/.test(String(h.id))) return;
        HD[h.id] = h;
        ids.has(h.id) && N.set(h.id, +h.n || 0);
      });
      /* client cards: the server's answer, lost ones come back; programs of clients sent before 27.12 → their cards go to the server */
      if (cq)
        try {
          await CRok(cq, r);
          r.cl && CRnw(CRq(HD)) && CRch();
          await CRgo(r.cl);
        } catch (e) {
          ErB(e);
        }
      /* read before, not in the cut list, nothing of his waits for it: asked last, in turn */
      const old = i => !!JCs[i] && !N.has(i) && rk[i] < 3,
        L = [...N.keys()].filter(i => !(JCs[i] && JCs[i].n >= N.get(i)));
      /* the server cut the list (≤100 as the coach; an old server: 100 together): a program with unfinished workouts that is missing there is asked for by its id: once, then ≤10 at a sync in turn; 400 / 403 = gone, not asked again */
      if (r.more ? r.more.c : r.list.length >= 100) {
        const Z = [...ids].filter(i => !N.has(i) && !X.has(i) && rk[i]);
        L.push(
          ...Z.filter(i => !old(i)),
          ...Z.filter(old)
            .sort((a, b) => (LA[a] || 0) - (LA[b] || 0))
            .slice(0, 10),
        );
      }
      /* programs of my clients without a workout here: with something ahead (lost workouts, 27.12) at once, the others last */
      JRls(HD, ids).forEach(i => ((rk[i] = JRd[i] && JRd[i][1] >= JRlo() ? 2 : -1), L.push(i)));
      const ix = new Map(L.map((i, j) => [i, j]));
      L.sort((a, b) => old(a) - old(b) || rk[b] - rk[a] || ix.get(a) - ix.get(b));
      JCsy._g = (JCsy._g || []).filter(t => Date.now() - t < 62e3);
      JCur.clear();
      L.forEach(i => old(i) || JCur.add(i));
      for (const id of L) {
        /* 40: his waiting move does not wait for the next portion */ if (!ok || JCsy._g.length >= (rk[id] > 2 ? 40 : 30)) break;
        const g = JCs[id];
        let since = g ? g.n : 0,
          n1 = since,
          W = null,
          q0 = null;
        const EV = [];
        LA[id] = Date.now();
        for (let t = 0; t < 5; t++) {
          const q = await JPq("/api/pg/get", g || t ? { id, since } : { id });
          if (!q) {
            ok = 0;
            break;
          }
          q.err && X.add(id);
          if (q.err || q.same || !Array.isArray(q.w)) break;
          W = q.w;
          q0 = q.pg;
          const ev = Array.isArray(q.ev) ? q.ev : [];
          EV.push(...ev);
          ev.forEach(e => (since = Math.max(since, +e.n || 0)));
          n1 = q.more ? since : Math.max(since, +(q.pg && q.pg.n) || 0);
          if (!q.more) break;
        }
        ok && JCur.delete(id);
        if (!W) continue;
        const R = {};
        W.forEach(x => {
          x && typeof x.w == "string" && (R[x.w] = x);
        });
        JCs[id] = { n: n1, r: R, ck: String((q0 && q0.ck) || "") };
        const a0 = JCap(id, R, EV);
        a0.ch && (ch = 1);
        MV.push(...a0.M);
      }
    } finally {
      ((JCsy._b = 0), (JCsy._t = 1), ok && (JCsy._ok = Date.now()));
      JCur.size &&
        !JCsy._c &&
        (JCsy._c = setTimeout(() => {
          JCsy._c = 0;
          /* JPsy reads a portion itself when a move waits */ (o.plans.some(p => JPl(p) && !p.done && JPfd(p)) ? JPsy() : JCsy()).catch(
            ErB,
          );
        }, 63e3));
      let pm = 0;
      for (const who of [...new Set(P.map(p => String(p.who)))]) {
        const s = me(who);
        s && (pm += PMc(who, s));
      }
      if (ch) {
        (o.plans.sort((p, u) => (p.date < u.date ? -1 : 1)), jt());
        const lm = MV[MV.length - 1];
        lm &&
          tt(
            a("{c} перенёс тренировку").replace("{c}", lm.who) +
              (MV.length > 1 ? " ×" + MV.length : " «" + (lm.name || a("Тренировка")) + "» → " + E(lm.date)),
          );
      }
      (ch || pm) && JCui(MV.length ? MV[MV.length - 1].who : "");
      ok && JRrd(HD) && JRgo(HD);
    }
  })());
}
/* Rebuild step 3, part 3 (20.12, api docs/sync-design.md): the CLIENT reads the coach's program from the server journal and writes her actions to it.
   The plan still arrives the old way (link / inbox / nc); a pack item with pg "<i>.<k>" gives the copy pgk = {i: program id, k: claim key ("" = linked without a claim),
   s: 1 claimed / 0 not yet, v: server version of the workout (base of an edit), dv / bv: change numbers of the date / the coach's sets last taken, d: server date last taken,
   t: ms of that (a client move = mv after t)}. JKsy (next to JPr: start +3 s, return to the app, online, every 2 min; only when a copy has pgk or a hide waits):
   claim → /api/pg/list → /api/pg/get for programs whose n grew → the server's result goes to the copies linked by the coach's workout id (cpid);
   then her moves (mv), finished workouts (done, id of the history workout) and deleted copies (hide), copies put back (show; queue localStorage.tb_pgq [[i, w, "hide" | "show", base, q, ms]] ≤500, 30 days) → /api/pg/edit.
   One rule for the copies: while the journal answers, the DATE comes only from the server (nc leaves it); the coach's sets are taken by each path only when its own version grows.
   Program state localStorage.tb_pgs {id: {n, ws (workouts), dn (done on the server), gx (hidden by the server), nw {w: first seen missing}}} ≤150.
   23.12: every changed program is read (before: only the 10 with the most changes, the newest one was left out for good). One pass = ≤10 claims, ≤25 gets, ≤10 programs written (server limits: 60 requests, 20 writes a minute),
   programs of copies in the calendar first, then the newest; what was read is applied and saved even when the next request fails; the rest goes 40 s later.
   Two programs with one workout (a put that timed out): the one with more changes wins. Off / old server / no network: silent, the old way goes on (JPq). Nothing new on screen. */
/* programs refused or gone for this phone (claim taken / key / own, 400, 403, not in the list): never linked again from a pack — localStorage.tb_pgn [[id, ms]] ≤60, 180 days */
const JKng = () => {
    try {
      const v = JSON.parse(localStorage.getItem("tb_pgn") || "[]");
      return Array.isArray(v)
        ? v.filter(x => Array.isArray(x) && /^[A-Za-z0-9]{12}$/.test(String(x[0])) && Date.now() - (+x[1] || 0) < 1552e7)
        : [];
    } catch {
      return [];
    }
  },
  JKnA = i => {
    try {
      const L = JKng().filter(x => x[0] !== i);
      L.push([i, Date.now()]);
      localStorage.setItem("tb_pgn", JSON.stringify(L.slice(-60)));
    } catch {}
  },
  /* 23.12: before app #375 a program missing in the server's cut list was taken for «gone» (link dropped, tb_pgn). A copy of a coach's workout without a link and a program in tb_pgn → the list is asked once (tb_pgh);
     the programs of the list are mine: out of tb_pgn, read again, JKap links their copies */
  JKhl = () => {
    try {
      return (
        !localStorage.getItem("tb_pgh") &&
        !!JKng().length &&
        o.plans.some(p => p.who == null && p.cpid && !p.pgk && !p.done && p.st !== "done")
      );
    } catch {
      return !1;
    }
  },
  JKat = s => {
    const m = /^([A-Za-z0-9]{12})\.([A-Za-z0-9]{4,24})$/.exec(String(s || ""));
    return m && !JKng().some(x => x[0] === m[1]) ? { i: m[1], k: m[2], s: 0 } : void 0;
  },
  JKon = u => !!(u && u.who == null && u.pgk && u.pgk.s && u.pgk.dv != null && JKsy._ok && Date.now() - JKsy._ok < 6e5 && JPoff !== 1 / 0),
  /* QA 20.12: nc waits for the journal's answer before it touches a linked copy (cold start / return after 10+ min: nc and JKsy start together, nc put the coach's date, JKsy put hers back — two toasts, the date jumped) */
  JKwt = () =>
    !o.plans ||
    JPoff === 1 / 0 ||
    (JKsy._ok && Date.now() - JKsy._ok < 6e5) ||
    !o.plans.some(u => u.who == null && u.pgk && u.pgk.s && u.pgk.dv != null)
      ? Promise.resolve()
      : Promise.race([Promise.resolve(JKsy._b ? JKsy._p : JKsy()).catch(() => {}), new Promise(f => setTimeout(f, 15e3))]),
  JKw = /^[A-Za-z0-9_-]{1,24}$/,
  /* 23.12: read again before every write (a delete made during a request was lost); storage full → the queue lives in memory until the next successful write (as JPdg / JPds) */
  JKqg = () => {
    let Q = JKsy._q;
    if (!Q)
      try {
        Q = JSON.parse(localStorage.getItem("tb_pgq") || "[]");
      } catch {}
    return Array.isArray(Q)
      ? Q.filter(
          x =>
            Array.isArray(x) &&
            /^[A-Za-z0-9]{12}$/.test(String(x[0])) &&
            JKw.test(String(x[1])) &&
            (x[2] === "hide" || x[2] === "show") &&
            Date.now() - (+x[5] || 0) < 2592e6,
        )
      : [];
  },
  JKqs = Q => {
    Q = Q.slice(-500);
    JKsy._q = null;
    try {
      Q.length ? localStorage.setItem("tb_pgq", JSON.stringify(Q)) : localStorage.removeItem("tb_pgq");
    } catch (e) {
      JKsy._q = Q;
      ErB(e);
    }
  },
  JKsg = () => {
    if (JKss._m) return JKss._m;
    try {
      const v = JSON.parse(localStorage.getItem("tb_pgs") || "{}");
      if (!v || typeof v != "object" || Array.isArray(v)) return {};
      for (const k of Object.keys(v)) {
        const s = v[k];
        if (!/^[A-Za-z0-9]{12}$/.test(k) || !s || typeof s != "object") {
          delete v[k];
          continue;
        }
        s.n = +s.n || 0;
        ["ws", "dn", "gx"].forEach(f => Array.isArray(s[f]) || (s[f] = []));
        (s.nw && typeof s.nw == "object" && !Array.isArray(s.nw)) || (s.nw = {});
      }
      return v;
    } catch {
      return {};
    }
  },
  JKss = S => {
    /* more than the server's list holds (100): a dropped state would be read again at every sync. Storage full → memory until the next successful write */
    JKss._m = null;
    const K = Object.keys(S);
    K.length > 150 && K.slice(0, K.length - 150).forEach(k => delete S[k]);
    try {
      K.length ? localStorage.setItem("tb_pgs", JSON.stringify(S)) : localStorage.removeItem("tb_pgs");
    } catch {
      JKss._m = S;
    }
  },
  JKs0 = () => ({ n: 0, ws: [], dn: [], gx: [], nw: {} }),
  JKbs = d => (d ? JSON.stringify([d.n || "", d.i, d.lb || []]) : ""),
  JKit = (x, c, d, b) =>
    b && typeof b == "object" && Array.isArray(b.i) ? Ro({ c: c || "", id: String(x.w), d, n: b.n, i: b.i, lb: b.lb }) : null;
/* the saved link of a client copy (DvPl): the copy has no who (own section) */
function JKok(p) {
  const g = p && p.pgk;
  return (
    !!g &&
    typeof g == "object" &&
    !Array.isArray(g) &&
    p.who == null &&
    /^[A-Za-z0-9]{12}$/.test(String(g.i)) &&
    (g.s === 0 || g.s === 1) &&
    ((g.k === "" && g.s === 1) || /^[A-Za-z0-9]{4,24}$/.test(String(g.k))) &&
    ["v", "dv", "bv", "t"].every(f => g[f] == null || (Number.isInteger(g[f]) && g[f] >= 0)) &&
    (g.d == null || /^\d{4}-\d{2}-\d{2}$/.test(String(g.d)))
  );
}
/* nc: a pack item with pg links the copy (none yet, or a newer coach version names another program) */
function JKnc(u, h) {
  if (!u || u.who != null || !h || !h.pg) return;
  const g = JKat(h.pg);
  g && (!u.pgk || (u.pgk.i !== g.i && h.rv > 0 && h.rv > (+u.crv || 0))) && (u.pgk = g);
}
/* one waiting action per workout: the last one counts */
function JKqa(op, L) {
  L = L.filter(p => p && p.who == null && p.pgk && p.cpid && !p.done && JKw.test(String(p.cpid)));
  if (!L.length) return;
  let Q = JKqg();
  L.forEach(p => {
    const w = String(p.cpid);
    /* put back → a waiting «hide» of the same workout in another program (the coach sent it twice) goes too */
    Q = Q.filter(x => !(x[1] === w && (op === "show" || x[0] === p.pgk.i)));
    Q.push([p.pgk.i, w, op, +p.pgk.v || 0, JPqi(), Date.now()]);
  });
  JKqs(Q);
  setTimeout(() => {
    JKsy().catch(ErB);
  }, 800);
}
/* the client deleted a copy linked to a program (RdAdd) → hide, kept until the server answered */
const JKhide = p => JKqa("hide", [p]),
  /* deleted copies are in the calendar again (RcAuto: «Put them back» or a new link) → show, or the server's «hidden» removed them at the next sync (23.12) */
  JKshow = L => JKqa("show", L);
const JKln = (i, ok) => {
  let c = 0;
  ok || JKnA(i);
  o.plans.forEach(p => {
    p.who == null && p.pgk && p.pgk.i === i && (ok ? p.pgk.s || ((p.pgk.s = 1), (c = 1)) : (delete p.pgk, (c = 1)));
  });
  return c;
};
/* the server's result for the copies of one program: date (dv), the coach's sets (bv), hidden (x); new workouts the client never had (T.add) */
function JKap(id, R, st, BW, DM, T) {
  const E = Array.isArray(R.ev) ? R.ev : [],
    now = Date.now(),
    first = !st.ws.length,
    seen = new Set(st.ws),
    cn0 = (R.pg && R.pg.c) || "";
  ((st.ws = []), (st.dn = []));
  for (const x of R.w) {
    const w = String((x && x.w) || "");
    if (!JKw.test(w)) continue;
    st.ws.push(w);
    const c = x.c || {},
      k = x.k || {},
      cn = Array.isArray(c.n) ? c.n : [],
      kn = Array.isArray(k.n) ? k.n : [],
      sdv = Math.max(+cn[0] || 0, +kn[0] || 0),
      sbv = +cn[1] || 0,
      fc = (+cn[0] || 0) >= (+kn[0] || 0),
      ok = /^\d{4}-\d{2}-\d{2}$/.test(String(x.d));
    k.dn && st.dn.push(w);
    if (BW[w] !== id || !ok) continue;
    const P = o.plans.filter(p => p.who == null && String(p.cpid || "") === w && (!p.pgk || (p.pgk.i === id && p.pgk.s)));
    if (!P.length) {
      if (
        x.x ||
        k.dn ||
        first ||
        o.hist.some(h => h.cpid === w) ||
        RDL.some(z => z[1] === w) ||
        (seen.has(w) && !st.gx.includes(w) && !st.nw[w])
      )
        continue;
      const t0 = +st.nw[w] || 0;
      if (!t0) {
        st.nw[w] = now;
        continue;
      }
      if (now - t0 < 18e4) continue;
      const it = JKit(x, cn0, x.d, x.b);
      it && T.add.push([id, it, { i: id, k: "", s: 1, v: +x.v || 0, dv: sdv, bv: sbv, d: x.d, t: now }]);
      continue;
    }
    delete st.nw[w];
    x.x || (st.gx = st.gx.filter(z => z !== w));
    for (const p of P) {
      if (p.done || p.st === "done" || (o.act && o.act.pid === p.id)) continue;
      const lost = !p.pgk;
      lost && ((p.pgk = { i: id, k: "", s: 1 }), (T.ch = 1));
      const g = p.pgk;
      g.v = +x.v || g.v || 0;
      /* linked again and in the calendar, the server still has her old «hide» (put back while the link was lost) → show */
      lost && x.x && !c.x && JKshow([p]);
      T.ch = 1;
      /* put back, the server does not know it yet (show waits): the copy stays, unless the coach deleted the workout */
      if (x.x && (c.x || !JKqg().some(z => z[1] === w && z[2] === "show"))) {
        T.rm.push([p, !!c.x]);
        st.gx.includes(w) || st.gx.push(w);
        continue;
      }
      if (g.dv == null) {
        /* a coach date later than her move (the link was lost meanwhile, nc did not come first) wins, as below */
        const ce = E.filter(e => e && e.w === w && e.by === "c" && e.d && e.d.d).pop(),
          cl = !!ce && +ce.at * 1e3 > (+p.mv || 0),
          mine = p.date !== x.d && p.mv && !(p.upd > p.mv) && !cl;
        /* a move the client made before the link: hers goes to the server (mv); a copy received before 08.12 (no rcv, moves not tracked) keeps its date */ mine ||
          p.date === x.d ||
          (!p.rcv && !(p.mv && cl)) ||
          DM.push([p, x.d, fc]);
        ((g.dv = sdv), (g.d = x.d), (g.t = mine ? 0 : now));
      } else if (sdv > g.dv) {
        if (p.date !== g.d && (+p.mv || 0) > (g.t || 0)) {
          /* both moved it: the later change wins */ const ce = E.filter(e => e && e.w === w && e.by === "c" && e.d && e.d.d).pop();
          ce && +ce.at * 1e3 > +p.mv && DM.push([p, x.d, 1]);
        } else p.date !== x.d && DM.push([p, x.d, fc]);
        ((g.dv = sdv), (g.d = x.d));
      }
      const it = JKit(x, cn0, c.d || x.d, c.b || x.b);
      if (it) {
        if (g.bv == null) {
          RcH(it) === p.rh || JKbs(it) === JKbs(Ro(Wi0(p))) || JKbd(p, it, T);
          g.bv = sbv;
        } else sbv > g.bv && (JKbd(p, it, T), (g.bv = sbv));
      }
    }
  }
}
/* the coach's sets replace the copy's (as a coach update in nc); the client's own edits stay until the coach changes the sets again */
function JKbd(p, it, T) {
  const b0 = JSON.stringify([p.name || "", p.items]),
    n = tc(it);
  ((p.items = n),
    (p.co = PcS(n)),
    it.n && (p.name = it.n),
    (p.rh = RcH(it)),
    JSON.stringify([p.name || "", p.items]) !== b0 && ((p.upd = Date.now()), T.up++),
    (T.ch = 1));
}
/* dates and removals: a coach move onto a day with another plan of the client waits (cfd, as in nc); a day freed by a workout of the same answer is free */
function JKfx(DM, T) {
  const NW = new Map(DM.map(([p, d]) => [p, d])),
    /* 23.12: the day is taken only by a copy of a program that changed and is not read yet (T.ur): that copy may move away too → no cfd and no message, the date is taken at a later sync (JKsy: p.date ≠ g.d) */ WT =
      new Set(),
    ur = c => !!(WT.has(c) || (T.ur && c.pgk && T.ur.has(c.pgk.i)));
  for (let ch = 1, g = 0; ch && g < 9; g++) {
    ch = 0;
    for (const [p, d, fc] of DM) {
      if (!fc || !NW.has(p)) continue;
      const B = o.plans.filter(
        c =>
          c !== p &&
          c.who == null &&
          !c.done &&
          c.st !== "done" &&
          !/^pdemo/.test(String(c.id)) &&
          !T.rm.some(r => r[0] === c) &&
          (NW.has(c) ? NW.get(c) : c.date) === d,
      );
      B.length && (NW.delete(p), B.every(ur) && WT.add(p), (ch = 1));
    }
  }
  const now = Date.now();
  for (const [p, d, fc] of DM) {
    p.pgk &&
      ((p.pgk.t = now),
      /* w = the coach's date waits (also after a restart, also for a copy without rcv) */ WT.has(p) ? (p.pgk.w = 1) : delete p.pgk.w);
    if (NW.has(p)) {
      (delete p.cfd, (p.date = d), (p.upd = now), fc && T.mv.push(d));
    } else WT.has(p) || (p.cfd !== d && ((p.cfd = d), T.cf.push([d, p.date])));
  }
  DM.length = 0;
  if (T.rm.length) {
    const X = new Set(T.rm.map(r => r[0]));
    o.plans = o.plans.filter(p => !X.has(p));
    T.rx.push(...T.rm.filter(r => r[1]).map(r => r[0]));
    T.rm.length = 0;
  }
}
async function JKsy() {
  if (JKsy._b) {
    JKsy._a = 1;
    return;
  }
  if (!Ot || !ht || JPoff > Date.now() || !Array.isArray(o.plans)) return;
  const own = () => o.plans.filter(p => p.who == null && p.pgk);
  if (!own().length && !JKqg().length && !JKhl()) return;
  JKsy._b = 1;
  JKsy._p = new Promise(f => (JKsy._f = f));
  const S = JKsg(),
    T = { ch: 0, up: 0, mv: [], cf: [], rm: [], rx: [], add: [] };
  /* the queue is never copied: what was answered (by q) and the new bases are kept here and applied to the queue as it is at that moment */
  const qd = new Set(),
    qb = {},
    QL = () =>
      JKqg()
        .filter(x => !qd.has(x[4]))
        .map(x => (qb[x[4]] ? [x[0], x[1], x[2], qb[x[4]], x[4], x[5]] : x));
  let M = null,
    more = 0;
  try {
    /* 1. claim: the first person who opened the link becomes the recipient; a forwarded link (taken), wrong key, own program → no link, silently */
    const CL = [
      ...new Map(
        own()
          .filter(p => !p.pgk.s)
          .map(p => [p.pgk.i, p.pgk.k]),
      ).entries(),
    ];
    CL.length > 10 && (more = 1);
    for (const [i, k] of CL.slice(0, 10)) {
      const r = await JPq("/api/pg/claim", { id: i, k });
      if (!r) return;
      JKln(i, r.ok && !r.err ? 1 : 0) && (T.ch = 1);
    }
    /* 2. my programs as the client */
    const q0 = JKqg(),
      L = await JPq("/api/pg/list", {});
    if (!L || !Array.isArray(L.list)) return;
    JKsy._ok = Date.now();
    M = {};
    L.list.forEach(x => {
      x && x.me === "k" && /^[A-Za-z0-9]{12}$/.test(String(x.id)) && (M[x.id] = x);
    });
    const R = {},
      U = new Set(),
      LV = new Set([
        ...own()
          .filter(p => p.pgk.s && !p.done && p.st !== "done")
          .map(p => p.pgk.i),
        ...q0.map(x => x[0]),
      ]);
    let gn = 25,
      cut = 0;
    /* the server cut the list (≤100; an old server: coach and client programs together): a missing program is not «gone», it is asked for by its id; no answer (U) → nothing changes until the next sync */
    if (L.more ? L.more.k : L.list.length >= 100) {
      own().forEach(p => p.pgk.s && !M[p.pgk.i] && U.add(p.pgk.i));
      q0.forEach(x => M[x[0]] || U.add(x[0]));
      /* a lost link may be outside the list too; refused = not hers, asked once */ const RF = JKsy._r || (JKsy._r = new Set());
      JKhl() && JKng().forEach(x => M[x[0]] || RF.has(x[0]) || U.add(x[0]));
      /* ≤10 at a sync, the longest not asked first: the programs of the list keep their share of the requests */
      const LA = JKsy._u || (JKsy._u = {});
      for (const id of [...U].sort((a, b) => (LA[a] || 0) - (LA[b] || 0)).slice(0, 10)) {
        gn--;
        LA[id] = Date.now();
        const n = S[id] && !Object.keys(S[id].nw).length ? S[id].n : 0,
          r = await JPq("/api/pg/get", n ? { id, since: n } : { id });
        if (!r) {
          cut = 1;
          break;
        }
        U.delete(id);
        r.err && RF.add(id);
        !r.err && r.pg && r.pg.me === "k" && ((M[id] = r.pg), Array.isArray(r.w) && (R[id] = r));
      }
    }
    /* programs of tb_pgn the server calls hers: read again, first */ const NB = JKng().filter(x => M[x[0]]);
    NB.forEach(x => {
      LV.add(x[0]);
      S[x[0]] && !R[x[0]] && (S[x[0]].n = 0);
    });
    own().forEach(p => {
      p.pgk.s && !M[p.pgk.i] && !U.has(p.pgk.i) && (JKnA(p.pgk.i), delete p.pgk, (T.ch = 1));
    });
    Object.keys(S).forEach(id => M[id] || U.has(id) || delete S[id]);
    /* a delete in a program whose claim still waits (more than 10 new programs) waits too */
    const CW = new Set(
      own()
        .filter(p => !p.pgk.s)
        .map(p => p.pgk.i),
    );
    q0.forEach(x => M[x[0]] || U.has(x[0]) || CW.has(x[0]) || qd.add(x[4]));
    /* every program of mine as the client: a program the coach made twice (put timed out) also holds copies of mine */
    const IDS = Object.keys(M).sort((a, b) => LV.has(b) - LV.has(a) || (+M[b].at || 0) - (+M[a].at || 0));
    for (const id of IDS) {
      if (cut) break;
      if (R[id]) {
        S[id] || (S[id] = JKs0());
        continue;
      }
      const st = S[id] || JKs0(),
        nw = Object.keys(st.nw).length;
      /* a new workout waits for the old way: read the program again until it is decided */
      if ((+M[id].n || 0) <= st.n && !nw) continue;
      if (gn < 1) {
        more = 1;
        break;
      }
      gn--;
      const r = await JPq("/api/pg/get", st.n && !nw ? { id, since: st.n } : { id });
      if (!r) {
        cut = 1;
        break;
      }
      if (r.err) {
        (JKln(id, 0), delete S[id], (T.ch = 1));
        continue;
      }
      S[id] = st;
      Array.isArray(r.w) ? (R[id] = r) : r.same && (st.n = +M[id].n || st.n);
    }
    /* 3. one workout in two programs: the one with more changes (a program not read yet: its copies in the calendar) */
    const BW = {},
      bt = (a, b) => (+M[a].n || 0) - (+M[b].n || 0) || (+M[a].at || 0) - (+M[b].at || 0);
    for (const id of IDS)
      (R[id]
        ? R[id].w.map(x => String(x && x.w))
        : S[id]
          ? S[id].ws
          : own()
              .filter(p => p.pgk.i === id && p.cpid)
              .map(p => String(p.cpid))
      ).forEach(w => {
        (!BW[w] || bt(id, BW[w]) > 0) && (BW[w] = id);
      });
    own().forEach(p => {
      const b = BW[String(p.cpid || "")];
      p.pgk.s && b && b !== p.pgk.i && ((p.pgk = { i: b, k: "", s: 1 }), S[b] && !R[b] && (S[b].n = 0), (T.ch = 1));
    });
    /* a waiting «show» goes to the program that holds the workout now */ const Q1 = QL();
    Q1.some(x => x[2] === "show" && BW[x[1]] && BW[x[1]] !== x[0]) &&
      JKqs(Q1.map(x => (x[2] === "show" && BW[x[1]] ? [BW[x[1]], x[1], x[2], BW[x[1]] === x[0] ? x[3] : 0, x[4], x[5]] : x)));
    const DM = [];
    T.ur = new Set([...U, ...CW, ...IDS.filter(id => !R[id] && (+M[id].n || 0) > ((S[id] && S[id].n) || 0))]);
    for (const id of IDS) R[id] && S[id] && (JKap(id, R[id], S[id], BW, DM, T), (S[id].n = +(R[id].pg && R[id].pg.n) || +M[id].n || 0));
    try {
      NB.some(x => R[x[0]]) && localStorage.setItem("tb_pgn", JSON.stringify(JKng().filter(x => !(M[x[0]] && R[x[0]]))));
      more || cut || U.size || (JKhl() && localStorage.setItem("tb_pgh", "1"));
    } catch {}
    /* a copy whose date differs from the server's without a move of hers (a lost save, a date set by the old way): the server's date */ own().forEach(
      p => {
        const g = p.pgk;
        g.s &&
          M[g.i] &&
          g.dv != null &&
          g.d &&
          (p.rcv > 0 || g.w) &&
          p.date !== g.d &&
          !((+p.mv || 0) > (g.t || 0)) &&
          !p.done &&
          p.st !== "done" &&
          !(o.act && o.act.pid === p.id) &&
          !DM.some(x => x[0] === p) &&
          DM.push([p, g.d, 1]);
      },
    );
    JKfx(DM, T);
    /* 4. the client's actions: moves, finished workouts, deleted copies */
    let en = 10;
    for (const id of IDS) {
      const st = S[id];
      if (!st || st.end) continue;
      for (let t = 0; t < 2; t++) {
        const ops = [],
          ref = [];
        own().forEach(p => {
          const g = p.pgk;
          g.i === id &&
            g.s &&
            !p.done &&
            p.st !== "done" &&
            JKw.test(String(p.cpid || "")) &&
            g.d &&
            g.dv != null &&
            p.date !== g.d &&
            (+p.mv || 0) > (g.t || 0) &&
            (ops.push({ op: "mv", w: String(p.cpid), d: p.date, base: +g.v || 0, q: JPqi() }), ref.push(["mv", p.id, +p.mv]));
        });
        const WS = new Set(st.ws),
          DN = new Set(st.dn),
          HD = new Set();
        o.hist.forEach(h => {
          const w = String((h && h.cpid) || "");
          w &&
            WS.has(w) &&
            !DN.has(w) &&
            !HD.has(w) &&
            JKw.test(String(h.id)) &&
            (HD.add(w), ops.push({ op: "done", w, r: String(h.id), q: JPqi() }), ref.push(["done", w]));
        });
        QL().forEach(x => {
          x[0] === id && (ops.push({ op: x[2], w: x[1], base: +x[3] || 0, q: x[4] }), ref.push([x[2], x]));
        });
        if (!ops.length) break;
        if (!t && en-- < 1) {
          more = 1;
          break;
        }
        const O = ops.slice(0, 30),
          r = await JPq("/api/pg/edit", { id, ops: O });
        if (!r) return;
        if (r.err) {
          QL().forEach(x => x[0] === id && qd.add(x[4]));
          r.e === "ended" ? (st.end = 1) : (JKln(id, 0), delete S[id]);
          T.ch = 1;
          break;
        }
        if (!Array.isArray(r.r)) break;
        const SH = [];
        let sb = 1 / 0;
        O.forEach((op, j) => {
          const x = r.r[j] || {},
            f = ref[j];
          if (x.err === "stale") {
            /* refused twice: nothing is given up, the next sync tries again (23.12: counted as done, the move went back) */
            t || ((sb = Math.min(sb, +op.base || 0)), f[0] !== "mv" && SH.push(f[1]));
            return;
          }
          if (f[0] === "mv") {
            /* the editor replaces the plan object: found by id. Moved again while the request was on its way → g.t stays at the move that was sent, the newer one goes next (23.12: it went back to the first date) */
            const p = o.plans.find(z => z.id === f[1]),
              g = p && p.pgk;
            g &&
              g.i === id &&
              (x.ok ? ((g.d = op.d), x.n && ((g.v = +x.n), (g.dv = Math.max(+x.n, g.dv || 0)))) : 0,
              (g.t = +p.mv > f[2] ? f[2] : Date.now()),
              g.t === f[2] && (JKsy._a = 1),
              (T.ch = 1));
          } else if (f[0] === "done") st.dn.push(f[1]);
          else {
            qd.add(f[1][4]);
            /* shown again: the whole program once more, the new copy takes its date and versions */
            f[0] === "show" && ((st.n = 0), (JKsy._a = 1));
          }
        });
        if (sb === 1 / 0) break;
        /* stale: read again, take the server's result, once more (a coach change made later than the client's wins) */ const r2 =
          await JPq("/api/pg/get", { id, since: Math.max(0, sb) });
        if (!r2) return;
        if (r2.err || !Array.isArray(r2.w)) break;
        (JKap(id, r2, st, BW, DM, T), (st.n = +(r2.pg && r2.pg.n) || st.n), JKfx(DM, T));
        const E2 = Array.isArray(r2.ev) ? r2.ev : [];
        SH.forEach(x => {
          const row = r2.w.find(y => y && String(y.w) === x[1]),
            ce = E2.filter(e => e && e.w === x[1] && e.by === "c" && +e.n > (+x[3] || 0)).pop();
          if (x[2] === "show") {
            !row || (row.c && row.c.x) ? qd.add(x[4]) : (qb[x[4]] = +row.v || x[3]);
            return;
          }
          if (!row || row.x || (ce && +ce.at * 1e3 > +x[5])) {
            qd.add(x[4]);
            row && !row.x && !st.gx.includes(x[1]) && st.gx.push(x[1]);
          } else qb[x[4]] = +row.v || x[3];
        });
      }
    }
    /* 5. a workout the coach added to the program and the old way did not bring within 3 min: like a plan from the inbox */
    const AG = {};
    T.add.forEach(([id, it, g]) => {
      o.plans.some(p => p.who == null && String(p.cpid || "") === it.id) || (AG[id] = AG[id] || new Map()).set(it.id, [it, g]);
    });
    for (const [id, L1] of Object.entries(AG)) {
      const L0 = [...L1.values()];
      const n = RcAuto("w", {
        list: L0.map(x => x[0]).sort((a, b) => (a.d < b.d ? -1 : 1)),
        c: L0[0][0].c,
        h: "g" + id + "." + ((M[id] && M[id].n) || 0),
        at: 0,
      });
      L0.forEach(([it, g]) => {
        const p = o.plans.find(p => p.who == null && !p.pgk && String(p.cpid || "") === it.id);
        p && (p.pgk = g);
      });
      n && (T.nt = 1);
      T.ch = 1;
    }
  } catch (e) {
    ErB(e);
  } finally {
    JKsy._b = 0;
    JKsy._f && (JKsy._f(), (JKsy._f = null));
    M && JKss(S);
    JKqs(QL());
    if (T.ch) {
      (T.up && He(), o.plans.sort((a, b) => (a.date < b.date ? -1 : 1)), jt());
      if (T.rx.length || T.cf.length || T.mv.length || T.up || T.nt || T.rm.length) {
        A();
        T.rx.length
          ? tt(
              T.rx.length === 1
                ? a("Тренер удалил тренировку") + " «" + (T.rx[0].name || a("Тренировка")) + "» · " + E(T.rx[0].date)
                : a("Тренер удалил тренировки: ") + T.rx.length,
            )
          : T.cf.length
            ? tt(
                a("Тренер перенёс тренировку на ") +
                  E(T.cf[0][0]) +
                  a(", но на этот день у вас уже есть свой план — тренировка осталась на ") +
                  E(T.cf[0][1]) +
                  a(". Перенесите её сами или удалите лишний план."),
              )
            : (T.mv.length || T.up) &&
              tt(
                T.mv.length === 1 && !T.up
                  ? a("Тренер перенёс тренировку на ") + E(T.mv[0])
                  : a("Тренер обновил план") + (T.mv.length + T.up > 1 ? ": " + TrN(T.mv.length + T.up) : ""),
              );
      }
    }
    more &&
      !JKsy._t &&
      (JKsy._t = setTimeout(() => {
        JKsy._t = 0;
        JKsy().catch(ErB);
      }, 4e4));
    JKsy._a &&
      ((JKsy._a = 0),
      setTimeout(() => {
        JKsy().catch(ErB);
      }, 500));
  }
}
