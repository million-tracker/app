function dp(t, e) {
  const n = pr(e);
  return n === "stack"
    ? cp(t, e).replace('<span class="pl-note">', '<span class="pl-note" data-a="tile" data-x="' + e + '" style="cursor:pointer">')
    : n === "none"
      ? '<div class="plates"><span class="pl-note">' +
        a("Гантели / свой вес") +
        '</span><button class="pl-kind" data-a="exk" data-x="' +
        e +
        '">' +
        a("Без визуализации") +
        " ⇄</button></div>"
      : pp(t).replace(/<\/div>$/, '<button class="pl-kind" data-a="exk" data-x="' + e + '">' + a("Штанга") + " ⇄</button></div>");
}
function pp(t) {
  const e = qt(),
    n = Math.round((e ? t * Gt : t) * 100) / 100,
    s = e ? 45 : 20,
    i = e ? rp : lp;
  if (n < s) return a('<div class="plates"><span class="pl-note">Легче грифа (') + s + " " + Z() + ")</span></div>";
  if (n > (e ? 900 : 400)) return "";
  let l = (n - s) / 2;
  const r = [];
  for (const [d, u, h] of i) for (; l >= d - 1e-6 && r.length < 14;) (r.push([d, u, h]), (l -= d));
  const c = r
      .map(([d, u, h]) => '<span class="pl" style="--h:' + h + "%;--c:" + u + '" title="' + at(d) + " " + Z() + '"></span>')
      .join(""),
    p = r.length ? a("На сторону: ") + r.map(d => at(d[0])).join(" + ") + " " + Z() + (l > 0.01 ? " (≈)" : "") : a("Пустой гриф");
  return '<div class="plates"><div class="bar"><span class="sleeve"></span>' + c + '</div><span class="pl-note">' + p + "</span></div>";
}
const He = () => nt.set("ex", JSON.stringify(o.ex)),
  It = () => {
    if (o.act) {
      o.act._sv = Date.now();
      const j = JSON.stringify(o.act);
      nt.set("act", j);
      try {
        LsW("tb_actm", j);
      } catch {}
    } else {
      nt.del("act");
      try {
        localStorage.removeItem("tb_actm");
      } catch {}
    }
    LsPq();
  },
  Ao = () => nt.set("idx", JSON.stringify([...new Set([...o.hist.map(t => t.id), ...SyNl.idx])])),
  In = () =>
    nt.set(
      "cfg",
      JSON.stringify({ rest: o.restSec, demo: o.demo, bw: o.bw, met: o.met, unit: o.unit, lang: o.lang || Q, snd: o.snd !== !1 }),
    ),
  jt = () => (DvPl(o.plans), CiPl(), CiCh && ((CiCh = 0), an()), JRre(), MbI(), nt.set("plans", JSON.stringify(o.plans))),
  Gs = () => nt.set("ridx", JSON.stringify([...new Set([...o.reps.map(t => t.id), ...SyNl.ridx])]));
function An(t) {
  DvR1(t) && (CiRp(t), nt.set("r_" + t.id, JSON.stringify(t)), Gs());
} /* 16.12 (owner: «офлайн-тренировка не сохранилась у Егора»): a finished workout or report is written to CloudStorage in the background (chunks of 2 000 chars, retries for ~1 min).
   Closing the mini app right after «Завершити» or a gym without signal lost it: «act» was already removed. Journal tb_pj keeps every r_/w_ write on the phone until the next start finds it in CloudStorage;
   missing ones are put back (PjL). Deleted keys (nt.del) are remembered in j.d (30 days): the daily orphan scan os() no longer brings back a report/workout whose removeItem never reached CloudStorage. */
/* 16.12 (owner: «перенёс со среды на четверг… свернул, открыл заново — ничего не изменилось»): the plans list goes to CloudStorage in the background (chunks, retries); minimizing right after a move lost it and the next start read the old list. tb_bk_pt marks a write that has not finished; the next start takes the phone copy tb_bk_plans and writes it again. */
let PlC = "";
const PlH = t => {
  t = String(t || "");
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = Math.imul(h, 33) ^ t.charCodeAt(i);
  return (h >>> 0).toString(36) + "." + t.length;
};
function PlW(t, w) {
  if (t !== "plans" || o.demo) return w;
  const e = String(Wn.plans || "");
  let ok = 0;
  try {
    ok = localStorage.getItem("tb_bk_plans") === e;
  } catch {}
  try {
    if (ok) {
      const u = PjU();
      let h = [PlC],
        b = SyBs(t);
      try {
        const m = JSON.parse(localStorage.getItem("tb_bk_pt") || "null");
        m && m.u === u && ((h = CqN(m.h, CqLs.plans || m.n)), (b = m.b));
      } catch {}
      LsW("tb_bk_pt", JSON.stringify({ u, at: Date.now(), h, n: PlH(e), b: b || void 0 }));
    } else localStorage.removeItem("tb_bk_pt");
  } catch {}
  Promise.resolve(w)
    .then(r => {
      try {
        r && !xe.plans && ((PlC = PlH(Wn.plans)), SyWr("plans", String(Wn.plans || "")), localStorage.removeItem("tb_bk_pt"));
      } catch {}
    })
    .catch(() => {});
  return w;
}
/* the phone copy wins only when CloudStorage still holds what it held before the unfinished write (or is broken) and the copy is the one being written: a newer list from another device stays.
   24.12: no time limit while the cloud is as before the write (was 3 days: a week without network lost every change). A broken list cannot be compared: the copy wins for 30 days, later both are joined (BkR in mp) */
function PlB(r, cs, bad) {
  PlC = PlH(cs);
  if (!se) return null;
  bad || CqE.plans || (SyTx.plans = cs || "");
  try {
    const m = JSON.parse(localStorage.getItem("tb_bk_pt") || "null");
    if (!m) return null;
    const U = !cs && CqE.plans,
      bk = localStorage.getItem("tb_bk_plans") || "",
      use = m.u === PjU() && PlH(bk) === m.n && (U || (bad ? Date.now() - m.at < 30 * 864e5 : [].concat(m.h).includes(PlC))) && PlC !== m.n;
    if (!use) {
      if (PlC !== m.n && !bad && !U && m.b && m.u === PjU() && PlH(bk) === m.n) {
        /* changed here and on another device since: both changes stay (merge.js) */
        const L = SyX && Ca(bk, r);
        L && L.forEach(p => SyFp(SyX, p.items));
        const g = SyM("plans", m.b, L ? JSON.stringify(L) : bk, cs, 0);
        if (g) {
          g.q.length && CqLq("plans", JSON.stringify(g.q));
          SyKeep("plans", g.v, cs);
          return g.v === cs ? null : Ca(g.v, r);
        }
      }
      PlC !== m.n && !bad && m.u === PjU() && PlH(bk) === m.n && CqLdf("plans", bk, cs);
      localStorage.removeItem("tb_bk_pt");
      return null;
    }
    const d = Ca(bk, r);
    if (Array.isArray(d)) {
      /* an empty answer without a proof: shown, sent by CqL after the cloud is asked again */
      U && ((Wn.plans = bk), setTimeout(() => CqL(1), 1500));
      if (SyX && d.reduce((c, p) => c + SyFp(SyX, p.items), 0)) {
        /* the exercises were joined while the app started: the copy gets the new numbers at once */
        const j = JSON.stringify(d);
        U && (Wn.plans = j);
        BkS("plans", j);
        m.n = PlH(j);
        LsW("tb_bk_pt", JSON.stringify(m));
      }
      return d;
    }
    localStorage.removeItem("tb_bk_pt");
    return null;
  } catch {
    return null;
  }
}
function PjU() {
  try {
    return String(((B && B.initDataUnsafe && B.initDataUnsafe.user) || {}).id || "");
  } catch {
    return "";
  }
}
function PjR() {
  const u = PjU();
  try {
    const j = JSON.parse(localStorage.getItem("tb_pj") || "null");
    if (j && typeof j == "object" && j.u === u && j.k && typeof j.k == "object") return ((j.d && typeof j.d == "object") || (j.d = {}), j);
  } catch {}
  return { u, k: {}, d: {} };
}
function PjW(j) {
  const n = Date.now();
  for (const x in j.d) n - j.d[x] > 30 * 864e5 && delete j.d[x];
  Object.keys(j.k)
    .sort((x, z) => j.k[z][0] - j.k[x][0])
    .slice(40)
    .forEach(x => delete j.k[x]);
  try {
    LsW("tb_pj", JSON.stringify(j));
  } catch {
    try {
      ((j.k = {}), localStorage.setItem("tb_pj", JSON.stringify(j)));
    } catch {}
  }
}
function PjS(t, e) {
  if (!/^[rw]_./.test(t) || o.demo) return;
  const j = PjR();
  ((j.k[t] = [Date.now(), String(e)]), delete j.d[t], PjW(j));
}
function PjD(t) {
  if (!/^[rw]_./.test(t)) return;
  const j = PjR();
  (delete j.k[t], (j.d[t] = Date.now()), PjW(j));
}
const PjOk = (t, x) =>
  !!x &&
  typeof x == "object" &&
  x.id === t.slice(2) &&
  (t[0] === "r"
    ? Array.isArray(x.e) && typeof x.d == "string" && (typeof x.c == "number" || (typeof x.c == "string" && !!x.c.trim()))
    : Array.isArray(x.sets) && x.sets.length > 0 && +x.s > 0);
function PjA(L) {
  let r = 0,
    w = 0;
  for (const [t, x] of L) {
    if (t[0] === "r") {
      if (o.reps.some(z => z.id === x.id)) continue;
      (o.reps.push(x), nt.set(t, JSON.stringify(x)), r++);
    } else {
      if (o.hist.some(z => z.id === x.id)) continue;
      (o.act && o.act.id === x.id && ((o.act = null), It()), o.hist.push(x), nt.set(t, JSON.stringify(x)), w++);
    }
  }
  (r && (o.reps.sort((x, z) => z.at - x.at), Gs()), w && (o.hist.sort((x, z) => z.s - x.s), Ao()));
  return r + w;
}
function PjL() {
  if (!se) return;
  try {
    const j = PjR(),
      n = Date.now(),
      L = [];
    let c = 0;
    for (const t of Object.keys(j.k)) {
      const [at, v] = j.k[t] || [],
        x = zt(v, null),
        id = t.slice(2);
      if ((t[0] === "r" ? o.reps : o.hist).some(z => z.id === id) || !(n - at < 14 * 864e5) || !PjOk(t, x)) {
        (delete j.k[t], (c = 1));
        continue;
      }
      L.push([t, x]);
    }
    c && PjW(j);
    const T0 = {};
    for (const [t] of L) T0[t] = j.k[t][0];
    const m = PjA(L);
    {
      /* 20.12: the rewrite in PjA must not renew the copy, or one that never reaches o.reps comes back on every start */ const j2 = PjR();
      for (const t in T0) j2.k[t] && (j2.k[t][0] = T0[t]);
      PjW(j2);
    }
    m &&
      setTimeout(() => {
        try {
          (tt(a("Восстановлено тренировок, которые не успели сохраниться: ") + m), A());
        } catch {}
      }, 1500);
  } catch (e) {
    ErB(e);
  }
}
