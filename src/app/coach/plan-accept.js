function IbOk(who) {
  return (
    '<p class="ibok">✅ ' +
    NtT([
      "План отправлен — появится у клиента, как только клиент откроет Million.",
      "План надіслано — з’явиться в клієнта, щойно клієнт відкриє Million.",
      "Plan sent — it shows up for the client as soon as the client opens Million.",
    ]) +
    "</p>"
  );
}
/* coach notices «<client> received the plan»: from the existing «got» mark of the sent links (PGt) */
function NtGot(P) {
  let t0 = Date.now();
  try {
    t0 = +localStorage.getItem("tb_ntf0") || t0;
  } catch {}
  const G0 = {};
  P.forEach(p => {
    if (!p.got || !p.sent || p.sent < t0 - 6e4) return;
    const c = p.gs ? "G" + p.gs + "|" + String(p.who || "").slice(0, 30) : LkA(p).slice(-1)[0];
    if (!c) return;
    (G0[c] = G0[c] || []).push(p);
  });
  let ch = 0;
  for (const [c, L] of Object.entries(G0)) {
    const kk = "g:" + c,
      ex = NTF.find(x => x.k === kk);
    if (ex) {
      /* a program sent workout by workout (gs, GSPx 15.12, removed 16.12; old series only) = one «delivered» card; it grows while the rest arrive */ if (
        c[0] === "G" &&
        !ex.x &&
        L.length > (ex.m || 0)
      ) {
        const D = L.map(p => p.date).sort();
        (Object.assign(ex, { ids: L.map(p => p.id).slice(0, 60), m: L.length, d0: D[0], d1: D[D.length - 1] }), (ch = 1));
      }
      continue;
    }
    const D = L.map(p => p.date).sort();
    (NTF.push({
      k: kk,
      t: "g",
      at: Math.max(...L.map(p => p.got)),
      n: String(L[0].who || "").slice(0, 30),
      ids: L.map(p => p.id).slice(0, 60),
      m: L.length,
      d0: D[0],
      d1: D[D.length - 1],
    }),
      (ch = 1));
  }
  ch && (NtSv(), A());
}
function RcF(m) {
  window.scrollTo(0, 0);
  setTimeout(() => {
    const ids = o.plans.filter(p => !p.who && p.rcv && Date.now() - p.rcv < 6e4).map(p => p.id);
    let c = null;
    for (const e of document.querySelectorAll("#view .plan [data-x]"))
      if (ids.includes(e.dataset.x)) {
        c = e.closest(".plan");
        break;
      }
    if (c) {
      const r = c.getBoundingClientRect();
      window.scrollTo({ top: Math.max(0, scrollY + r.top - 70), behavior: "smooth" });
      c.classList.remove("rcvhl");
      void c.offsetWidth;
      c.classList.add("rcvhl");
      setTimeout(() => c.classList.remove("rcvhl"), 1300);
    }
    tt(m, 2e3);
  }, 60);
} /* a coach plan replaces the plans of that day that are not done yet (owner 12.12): done ones, the plan of the running workout and plans of the same delivery (KP) stay; returns the replaced plans */
function ec(t, e, KP) {
  const n = tc(t);
  if (o.plans.some(s => s.date === t.d && !s.who && s.done && ((t.id && s.cpid === t.id) || s.name === t.n))) return [];
  He();
  const R = o.plans.filter(
    s => s.date === t.d && !s.who && !s.done && s.st !== "done" && !(o.act && o.act.pid === s.id) && !(KP && KP.has(s.id)),
  );
  R.length && (o.plans = o.plans.filter(s => !R.includes(s)));
  const P = Object.assign(
    {
      id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      date: t.d,
      name: t.n,
      items: n,
      co: PcS(n),
      from: t.c || "-",
      cpid: t.id || void 0,
      rcv: Date.now(),
      rh: RcH(t),
      crv: t.rv || void 0,
      cci: t.ci || void 0,
      pgk: JKat(t.pg),
    },
    e || {},
  );
  o.plans.push(P);
  KP && KP.add(P.id);
  return R;
}
const LkA = p => {
    const r = [];
    (p.sid && r.push("s" + p.sid), p.wsid && r.push("w" + p.wsid));
    (Array.isArray(p.lk) ? p.lk : []).forEach(c => r.includes(c) || r.push(c));
    return r;
  },
  LkO = p => {
    const c = LkA(p);
    c.length && (p.lk = c.slice(-8));
  };
async function LkM() {
  if (!Ot || !ht) return;
  try {
    if (localStorage.getItem("tb_lkm")) return;
  } catch {
    return;
  }
  const P = o.plans.filter(p => p.who && p.sent && !p.done && p.date >= q(dt(new Date(), -1)));
  if (!P.length) {
    try {
      localStorage.setItem("tb_lkm", "1");
    } catch {}
    return;
  }
  const r = await _t("/api/mplan/mine", {});
  if (!r || !Array.isArray(r.list)) return;
  const S = new Set();
  for (const m of r.list) {
    const w = m && m.plan && m.plan.w;
    if (typeof w != "string" || !/^[A-Za-z0-9]{6,16}$/.test(String(m.id))) continue;
    let ids = [],
      c;
    try {
      if (w[0] === "W") {
        const u = await Hn(w.slice(1));
        ids = (Array.isArray(u && u.wk) ? u.wk : []).map(x => x && x.id);
        c = "w";
      } else {
        const u = await Hn(w);
        ids = [u && u.id];
        c = "s";
      }
    } catch {
      continue;
    }
    for (const p of P)
      if (ids.includes(p.id) && !LkA(p).includes(c + m.id)) {
        LkO(p);
        p.lk = (p.lk || []).concat(c + m.id).slice(-8);
        S.add(p);
      }
  }
  try {
    localStorage.setItem("tb_lkm", "1");
  } catch {}
  if (S.size) {
    jt();
    const L = [...S];
    await Qs(L[0], 1, L);
  }
}
async function Qs(t, quiet, LL) {
  if (!Ot || !ht || !t || !t.who || !LkA(t).length) return !1;
  const X = MbN();
  try {
    const C = LkA(t),
      L = LL || [t];
    LL ||
      o.plans.forEach(p => {
        p !== t && p.who && p.chg && LkA(p).some(c => c[0] === "w" && C.includes(c)) && L.push(p);
      });
    const K = [...new Set(L.flatMap(LkA))],
      ok = {},
      SG = () =>
        JSON.stringify(o.plans.filter(p => p.who && LkA(p).some(c => K.includes(c))).map(p => [p.id, p.rv, p.chg, p.lk, p.bs, p.bo])),
      S0 = quiet ? SG() : "";
    for (const c of K) {
      try {
        const B = {};
        let e;
        if (c[0] === "w") {
          const g = o.plans.filter(p => p.who && LkA(p).includes(c)).sort((x, y) => (x.date < y.date ? -1 : 1));
          e = "W" + (await Zn(Object.assign({ v: 1, c: we(), wk: g.map(p => MbW(p, X, B)) }, PDLc(c))));
        } else
          e = await Zn(
            MbW(
              L.find(p => LkA(p).includes(c)),
              X,
              B,
            ),
          );
        const s = await _t("/api/mplan/upd", { id: c.slice(1), plan: { k: "w", w: e }, mb: { w: B, del: MbDl(PDLg()[c]) } });
        ok[c] = s && s.ok ? 1 : 0;
        MbA(s, X, B);
      } catch (x) {
        ok[c] = / 40[34]$/.test(String(x && x.message)) ? 2 : 0;
      }
    }
    /* 17.12: a link sent again from this phone is checked against the server at the next start (SrvC) */ try {
      const T = JSON.parse(localStorage.getItem("tb_srvc") || "{}") || {};
      let x = 0;
      K.forEach(c => ok[c] === 1 && T[c] && (delete T[c], (x = 1)));
      x && localStorage.setItem("tb_srvc", JSON.stringify(T));
    } catch {}
    let all = !0;
    L.forEach(p => {
      const cur = ["s" + p.sid, "w" + p.wsid];
      Array.isArray(p.lk) && ((p.lk = p.lk.filter(c => ok[c] !== 2 || cur.includes(c))), p.lk.length || delete p.lk);
      LkA(p).every(c => ok[c] === 1 || (ok[c] === 2 && !cur.includes(c)))
        ? p.chg && !MbCh(p, X) && (delete p.chg, (p.auto = Date.now()))
        : (all = !1);
    });
    MbDone(X, p => LkA(p).every(c => ok[c] === 1));
    /* 17.12: a quiet retry (ChgR, every 2 min) that changed nothing does not save or re-render */ return (
      (!quiet || S0 !== SG()) && (jt(), A()),
      all && !quiet && tt(a("Изменения отправлены — у клиента план обновится сам")),
      all
    );
  } catch (e) {
    ErB(e);
    return !1;
  } finally {
    /* the journal after the link: it gets the joined workout, not the older copy of this phone (28.12) */ JPsy().catch(ErB);
  }
}
/* 17.12 (owner: moves that never reached the client): a coach change that could not be sent (no network, server error) stays «chg»; it is sent again quietly at start, on return to the app, when the network is back and every 2 min — one upd per link, no messages; ≤6 tries per plan until the next return */ async function ChgR() {
  if (!Ot || !ht || ChgR._b || navigator.onLine === !1) return;
  const N = ChgR._n || (ChgR._n = {}),
    P = o.plans.filter(p => p.who && p.sent && p.chg && LkA(p).length && (N[p.id] || 0) < 6 && p.date >= q(dt(new Date(), -60)));
  /* links of the changed plans take their deletes along (PDLc) only when they are sent, so the deletes go first */
  const DW = Object.keys(PDw()).filter(c => (N[c] || 0) < 6);
  if (!P.length && !DW.length) return;
  ChgR._b = 1;
  try {
    DW.forEach(c => (N[c] = (N[c] || 0) + 1));
    DW.length && (await PDgo(DW));
    const LW = PDw();
    DW.forEach(c => LW[c] || delete N[c]);
    const S = new Set();
    for (const p of P) {
      if (S.has(p)) continue;
      const C = LkA(p),
        L = P.filter(x => !S.has(x) && LkA(x).some(c => C.includes(c)));
      L.forEach(x => S.add(x));
      await Qs(p, 1, L);
      L.forEach(x => {
        x.chg ? (N[x.id] = (N[x.id] || 0) + 1) : delete N[x.id];
      });
    }
  } finally {
    ChgR._b = 0;
  }
}
/* 17.12: the coach's calendar lost moves that the server has (a save of the plans list cut off before 16.12): once per link per 6 h or when its plans change, /api/mplan/many (the author gets his own versions) → when the server version is newer (rv, else time) and its dates differ, a card «Newer dates on the server» → sheet → «Restore» sets only those dates. Never by itself; links with unsent changes (chg) are skipped, those go up (ChgR) */ let SRV =
  [];
async function SrvC() {
  if (!Ot || !ht || SrvC._b || navigator.onLine === !1) return;
  const G = new Map();
  for (const p of o.plans) {
    if (!p.who || !p.sent || p.done || p.st === "done" || JCkd(p)) continue;
    const c = p.wsid ? "w" + p.wsid : p.sid ? "s" + p.sid : "";
    c && (G.has(c) || G.set(c, []), G.get(c).push(p));
  }
  if (!G.size) return;
  let T = {},
    D = {};
  try {
    ((T = JSON.parse(localStorage.getItem("tb_srvc") || "{}") || {}), (D = JSON.parse(localStorage.getItem("tb_srvd") || "{}") || {}));
  } catch {}
  const now = Date.now(),
    sg = L => Js(JSON.stringify(L.map(p => [p.id, p.date, p.rv || 0]))),
    ids = [];
  for (const [c, L] of G) {
    const W = o.plans.filter(p => p.who && LkA(p).includes(c));
    if (W.some(p => p.chg) || W.some(p => !I(p.who, L[0].who))) continue;
    const t = T[c];
    (t && now - t[0] < 6 * 36e5 && t[1] === sg(L)) || ids.push(c);
  }
  if (!ids.length) return;
  SrvC._b = 1;
  try {
    let r = null;
    try {
      r = await _t("/api/mplan/many", { ids: ids.slice(0, 60).map(c => c.slice(1)), since: {} });
    } catch {
      return;
    }
    if (!r || !r.r) return;
    let ch = 0;
    for (const c of ids.slice(0, 60)) {
      const L = G.get(c).filter(p => !p.chg),
        v = r.r[c.slice(1)],
        w = v && v.plan && v.plan.w;
      T[c] = [now, sg(G.get(c))];
      if (typeof w != "string" || !L.length || +D[c] >= +v.at) continue;
      let d = [];
      try {
        if (w[0] === "W") {
          const u = await Hn(w.slice(1));
          d = (Array.isArray(u && u.wk) ? u.wk : []).map(Ro).filter(Boolean);
        } else {
          const u = await Xs(w);
          u && (d = [u]);
        }
      } catch {
        continue;
      }
      const X = L.map(p => [p, d.find(x => x.id && x.id === p.id)]).filter(z => z[1]),
        T0 = Math.max(...L.map(p => Math.max(+p.sent || 0, +p.auto || 0))),
        nw = X.some(([p, x]) => x.rv > 0 && p.rv > 0) ? X.some(([p, x]) => x.rv > p.rv) : +v.at * 1e3 > T0 + 12e4,
        M = X.filter(([p, x]) => x.d !== p.date && (!(x.rv > 0 && p.rv > 0) || x.rv > p.rv));
      const had = SRV.some(z => z.c === c);
      ((SRV = SRV.filter(z => z.c !== c)), had && (ch = 1));
      nw &&
        M.length &&
        (SRV.push({ c, who: L[0].who, at: +v.at, L: M.map(([p, x]) => [p.id, x.d, p.date, String(p.name || "").slice(0, 60)]) }), (ch = 1));
    }
    const K = Object.keys(T);
    K.length > 120 &&
      K.sort((a, b) => T[a][0] - T[b][0])
        .slice(0, K.length - 120)
        .forEach(k => delete T[k]);
    try {
      localStorage.setItem("tb_srvc", JSON.stringify(T));
    } catch {}
    ch && A();
  } finally {
    SrvC._b = 0;
  }
}
function SrvB() {
  return SRV.filter(z => We().some(x => I(x, z.who)))
    .map(
      z =>
        '<div class="ntc" data-k="' +
        y(z.c) +
        '"><button class="ntb" data-a="srvopen" data-x="' +
        y(z.c) +
        '"><span class="nti" aria-hidden="true">🗓️</span><span class="ntt"><b>' +
        a("На сервере более новые даты") +
        ": " +
        TrN(z.L.length) +
        "</b><span>" +
        y(z.who) +
        " · " +
        a("Нажмите, чтобы посмотреть") +
        '</span></span></button><button class="ntx" data-a="srvno" data-x="' +
        y(z.c) +
        '">' +
        NtT(["Закрыть", "Закрити", "Close"]) +
        "</button></div>",
    )
    .join("");
}
function SrvV(z) {
  return (
    '<div class="eyebrow">' +
    y(z.who) +
    "</div><h3>" +
    a("На сервере более новые даты") +
    '</h3><p class="muted" style="margin:4px 0 12px">' +
    a(
      "На сервере сохранена более новая версия программы — именно её получает клиент. В календаре на этом телефоне даты старее: похоже, сохранение не успело завершиться.",
    ) +
    '</p><div class="ntpl">' +
    z.L.map(
      x =>
        '<div class="ntp"><span><b style="color:var(--fg)">' +
        y(x[3] || a("Тренировка")) +
        "</b><br>" +
        E(x[2]) +
        " → " +
        E(x[1]) +
        "</span></div>",
    ).join("") +
    '</div><p class="note">' +
    a("«Восстановить» изменит только даты этих тренировок.") +
    '</p><button class="btn primary wide" style="margin-top:14px" data-a="srvgo" data-x="' +
    y(z.c) +
    '">' +
    a("Восстановить") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="srvno" data-x="' +
    y(z.c) +
    '">' +
    a("Оставить как есть") +
    "</button>"
  );
}
function SrvD(c, at) {
  try {
    const D = JSON.parse(localStorage.getItem("tb_srvd") || "{}") || {};
    D[c] = at;
    const K = Object.keys(D);
    K.length > 120 && K.slice(0, K.length - 120).forEach(k => delete D[k]);
    localStorage.setItem("tb_srvd", JSON.stringify(D));
  } catch {}
  SRV = SRV.filter(z => z.c !== c);
}
/* set types in a plan from the coach are the coach's: the client cannot change them (owner 30.11) */ function TyL() {
  (k("light"), tt(a("Тип подхода задал тренер — изменить его нельзя")));
}
/* type of the next set: in a coach plan always the coach's slot (bug 13.12), else the draft */ function TyP(e, x, n, wu) {
  const P = e && e.from && e.plan && e.plan.find(p => p.x === x),
    q = P && P.s[n];
  return q ? (q[2] === 2 ? 2 : q[2] ? 1 : 0) : wu === 2 ? 2 : wu ? 1 : 0;
}
const PDLg = () => {
    try {
      return JSON.parse(localStorage.getItem("tb_pdl") || "{}") || {};
    } catch {
      return {};
    }
  },
  PDLc = c => {
    const T = PDLg()[c];
    return Array.isArray(T) && T.length ? { del: T } : {};
  };
/* coach deleted sent plans: the next version of each of their links lists the ids in "del", the client's app removes its copy (nc) */ const DXg =
    () => {
      const X = new Set();
      try {
        Object.values(PDLg()).forEach(v => (v || []).forEach(x => X.add(String(x))));
        Object.values(JSON.parse(localStorage.getItem("tb_pdc") || "{}") || {}).forEach(v => (v || []).forEach(x => X.add(String(x))));
      } catch {}
      return X;
    },
  CLn = t => je().find(l => I(l, t)) || t;
function PDC(w, L) {
  if (!w || !L || !L.length) return;
  try {
    const T = JSON.parse(localStorage.getItem("tb_pdc") || "{}") || {},
      k = String(w).trim().toLowerCase();
    T[k] = [...(T[k] || []).filter(x => !L.some(p => p.id === x)), ...L.map(p => p.id)].slice(-120);
    localStorage.setItem("tb_pdc", JSON.stringify(T));
  } catch {}
}
function PDCo(w) {
  try {
    const T = JSON.parse(localStorage.getItem("tb_pdc") || "{}") || {},
      d =
        T[
          String(w || "")
            .trim()
            .toLowerCase()
        ];
    return Array.isArray(d) && d.length ? { del: d.slice(-120) } : {};
  } catch {
    return {};
  }
}
const RcDn = t => {
  const D = (t && t.del) || [];
  return D.length
    ? o.plans.filter(
        p =>
          !p.who &&
          !p.done &&
          p.st !== "done" &&
          p.cpid &&
          D.includes(String(p.cpid)) &&
          I(p.from, t.c || "-") &&
          !(o.act && o.act.pid === p.id),
      )
    : [];
};
const EmA = () => {
    const t = o.act;
    return !!t && !t.sets.length && !(t.order || []).length && !t.who && !t.pname;
  },
  EmX = () => {
    EmA() && ((o.act = null), (o.rest.end = 0), (o.openEx = null), It());
  };
function RcD(t) {
  const R = RcDn(t);
  R.length && (o.plans = o.plans.filter(p => !R.includes(p)));
}
/* 28.12: links whose delete has not reached the server yet, tb_pdw {link: ms} (60 days). Set before the request, so closing the app does not lose it; ChgR sends them again. Before: a workout without the journal, deleted without a network, stayed with the client for good */
const PDw = () => {
    const T = JRl("tb_pdw", {});
    return Object.fromEntries(
      Object.entries(T).filter(([c, t]) => /^[sw][A-Za-z0-9]{6,16}$/.test(c) && Date.now() - (+t || 0) < 60 * 864e5),
    );
  },
  PDwS = (L, on) => {
    const T = PDw();
    L.forEach(c => (on ? (T[c] = Date.now()) : delete T[c]));
    JRs("tb_pdw", T);
  };
/* the pack of every link without the deleted workouts and with their ids (del) → 1 = every link has it */
async function PDgo(C) {
  let ok = 1;
  const X = MbN(),
    K1 = {};
  for (const c of C) {
    try {
      /* read for every link: one more workout can be deleted during the request before */
      const B = {},
        T = PDLg(),
        t = PDw()[c],
        g = o.plans.filter(x => x.who && LkA(x).includes(c)).sort((x, v) => (x.date < v.date ? -1 : 1)),
        e = "W" + (await Zn({ v: 1, c: we(), wk: g.map(p => MbW(p, X, B)), del: T[c] || [] })),
        s = await _t("/api/mplan/upd", { id: c.slice(1), plan: { k: "w", w: e }, mb: { w: B, del: MbDl(T[c]) } });
      /* one more delete made during the request waits for its own answer */
      s && s.ok ? ((K1[c] = 1), MbA(s, X, B), PDw()[c] === t && PDwS([c])) : (ok = 0);
    } catch (x) {
      / 40[34]$/.test(String(x && x.message)) ? PDwS([c]) : (ok = 0);
    }
  }
  const n = MbDone(X, p => LkA(p).every(c => K1[c]));
  (n || Object.keys(K1).length) && jt();
  n && A();
  return ok;
}
async function PDel(P0, QT) {
  const PL = Array.isArray(P0) ? P0 : [P0];
  JPdel(PL);
  const T = PDLg(),
    C = [...new Set(PL.flatMap(LkA))];
  PL.forEach(p =>
    LkA(p).forEach(c => {
      T[c] = [...(T[c] || []).filter(x => x !== p.id), p.id].slice(-60);
    }),
  );
  if (!C.length) return;
  MbDa(PL.map(p => p.id));
  const K0 = Object.keys(T);
  K0.length > 200 && K0.slice(0, K0.length - 200).forEach(k => delete T[k]);
  try {
    localStorage.setItem("tb_pdl", JSON.stringify(T));
  } catch {}
  PDwS(C, 1);
  if (!Ot || !ht) return;
  const ok = await PDgo(C);
  /* QA 16.12: Wi gives the coach plans rv/rvh, save them, or the next send raises rv again */ if (QT && ok) return;
  tt(a(ok ? "Тренировка удалена — у клиента она тоже исчезнет" : "Тренировка удалена. Клиент узнает, когда появится связь"));
}
async function PGt(nm) {
  if (!Ot || !ht) return;
  MnGot(nm).catch(ErB);
  const P = o.plans.filter(p => p.who && p.sent && !p.got && !p.done && (!nm || I(p.who, nm)));
  const ids = [...new Set(P.flatMap(p => LkA(p).map(c => c.slice(1))))].slice(0, 60);
  if (!ids.length || Date.now() - (PGt._t || 0) < 2e4) return;
  PGt._t = Date.now();
  let r = null;
  try {
    r = await _t("/api/mplan/got", { ids });
  } catch {
    return;
  }
  if (!r || !r.g) return;
  let ch = 0;
  P.forEach(p => {
    const g = LkA(p)
      .map(c => +r.g[c.slice(1)] || 0)
      .filter(Boolean);
    g.length && ((p.got = Math.min(...g) * 1e3), (ch = 1));
  });
  ch && NtGot(P);
  if (ch && (jt(), Jt === "clplans" && o._gtn)) {
    const n = w(".panel"),
      s = n ? n.scrollTop : 0;
    (H(Gi(o._gtn), "clplans"), n && (n.scrollTop = s));
  }
}
/* 17.12: a coach version known to the copy whose date did not arrive: the client did not move it herself (mv; a coach update after her move wins, upd > mv), received by an app that keeps mv (rcv, 08.12), not the running workout */ const NcSt =
  (u, h) =>
    !!h &&
    /^\d{4}-\d{2}-\d{2}$/.test(h.d) &&
    h.d !== u.date &&
    u.rcv > 0 &&
    !(u.mv && !(u.upd > u.mv)) &&
    !(h.rv > 0 && u.crv > 0 && h.rv !== u.crv) &&
    !(
      o.act && o.act.pid === u.id
    ); /* QA 17.12 (app#344): only the coach version the copy knows (rv = crv); a stale link (rv < crv: the copy got a newer version by another link) never brings back its older date nor frees a day */
/* 17.12: links received from a coach (tb_rlk [[id, received ms, server at seen]], 60 days, ≤80) + plan notices p:w…/p:s… → nc asks them too */ function RlkG() {
  try {
    const v = JSON.parse(localStorage.getItem("tb_rlk") || "[]");
    return Array.isArray(v) ? v.filter(x => Array.isArray(x) && typeof x[0] == "string" && /^[A-Za-z0-9]{6,16}$/.test(x[0])) : [];
  } catch {
    return [];
  }
}
function RlkP(L) {
  const t0 = Date.now() - 60 * 864e5,
    M = new Map();
  for (const x of L)
    if (+x[1] > t0) {
      const m = M.get(x[0]);
      M.set(x[0], [x[0], Math.max(+x[1] || 0, m ? m[1] : 0), Math.max(+x[2] || 0, m ? m[2] : 0)]);
    }
  try {
    localStorage.setItem("tb_rlk", JSON.stringify([...M.values()].sort((a, b) => b[1] - a[1]).slice(0, 80)));
  } catch {}
}
function RlkA(id, at) {
  id && RlkP(RlkG().concat([[String(id), Date.now(), +at || 0]]));
}
function RlkS(L) {
  const G = RlkG();
  L.forEach(([r, at]) => {
    const x = G.find(y => y[0] === r);
    x ? (x[2] = Math.max(+x[2] || 0, at)) : G.push([r, Date.now(), at]);
  });
  RlkP(G);
}
function RlkL() {
  const t0 = Date.now() - 60 * 864e5,
    L = RlkG()
      .filter(x => +x[1] > t0)
      .map(x => [x[0], +x[2] || 0]);
  for (const n of NTF)
    if (n && n.t === "p" && +n.at > t0)
      for (const k of [n.k].concat(n.ks || [])) {
        const m = /^p:[ws]([A-Za-z0-9]{6,16})$/.exec(String(k));
        m && !L.some(x => x[0] === m[1]) && L.push([m[1], 0]);
      }
  return L.slice(0, 60);
}
async function nc(FULL) {
  if (!Ot || !ht) return;
  const t = mt(),
    e = o.plans.filter(r => !r.who && !r.done && (r.sid || r.wsid) && r.date >= q(dt(z(t), -60)));
  /* 16.12: -14 days (was -1): the coach moved a missed Mon to Wed, the client never got it; 17.12: -60 days (a workout missed 20 days ago and moved forward by the coach never came) */ if (
    !e.length
  )
    return;
  const n = {};
  for (const r of e) {
    const c = r.sid || r.wsid;
    n[c] = Math.max(n[c] || 0, r.sat || 0);
  }
  /* 17.12: also every link received in the last 60 days (RlkL: tb_rlk + notices): a copy that came by another link of the same coach workout gets a newer coach revision from it (only rv > crv, only copies the client has) */ const XS =
      RlkL().filter(x => !(x[0] in n)),
    ids = Object.keys(n)
      .reverse()
      .concat(XS.map(x => x[0]))
      .slice(0, 60),
    XN = new Set(XS.map(x => x[0]));
  let s = null;
  try {
    s = await _t("/api/mplan/many", {
      ids,
      since: Object.assign(
        FULL ? Object.fromEntries(Object.keys(n).map(x => [x, 0])) : Object.assign({}, n),
        Object.fromEntries(XS.map(x => [x[0], x[1]])),
      ),
    });
  } catch {
    return;
  }
  if (!s || !s.r) return;
  await JKwt();
  let i = 0;
  const MV = [],
    CF = [],
    RM = [],
    l = r => JSON.stringify([r.date, r.name || "", r.items.map(c => [o.ex[c.x], c.s, c.c || "", c.ss || 0, c.u || ""])]);
  for (const [r, c] of Object.entries(s.r)) {
    const p = c && c.plan && c.plan.w;
    if (typeof p != "string") continue;
    let d = [],
      DL = [];
    try {
      if (p[0] === "W") {
        const u = await Hn(p.slice(1));
        DL = Array.isArray(u && u.del) ? u.del.map(String) : [];
        d = (Array.isArray(u && u.wk) ? u.wk : []).map(Ro).filter(Boolean);
      } else {
        const u = await Xs(p);
        u && (d = [u]);
      }
    } catch {}
    /* bug 16.12 (coach moved Mon→Wed and Wed→Thu in one update): the Mon plan was checked against the Wed plan BEFORE that one moved on, so the client kept Mon; a plan of this update that moves away frees its day */ const NW =
      new Map();
    for (const b of e)
      if ((b.sid || b.wsid) === r && !b.done && !JKon(b)) {
        const x = d.find(z => z.id && z.id === b.cpid);
        x && (((b.rh || b.crv) && (RvN(b, x) ?? RcH(x) !== b.rh)) || NcSt(b, x)) && NW.set(b, x.d);
      }
    /* a move blocked by the client's own plan does not free its day (QA 16.12) */ for (let ch = 1, g = 0; ch && g < 9; g++) {
      ch = 0;
      for (const [b, nd] of NW)
        o.plans.some(
          c => c !== b && !c.who && !c.done && c.st !== "done" && !/^pdemo/.test(String(c.id)) && (NW.has(c) ? NW.get(c) : c.date) === nd,
        ) && (NW.delete(b), (ch = 1));
    }
    const TK = (u, dd) =>
      o.plans.some(
        b => b !== u && !b.who && !b.done && b.st !== "done" && !/^pdemo/.test(String(b.id)) && (NW.has(b) ? NW.get(b) : b.date) === dd,
      );
    for (const u of e.filter(h => (h.sid || h.wsid) === r || (h.cpid && h.crv > 0 && d.some(b => b.id === h.cpid && b.rv > h.crv)))) {
      const OW = (u.sid || u.wsid) === r;
      if (OW && u.cpid && DL.includes(String(u.cpid)) && !u.done && !(o.act && o.act.pid === u.id) && !d.some(b => b.id === u.cpid)) {
        ((u.sat = c.at || u.sat), RM.push(u));
        continue;
      }
      /* 16.12 (review 4a): a plan with cpid is matched only by the coach id; an old plan without it takes the single link once and keeps its id */ const h =
        u.cpid ? d.find(b => b.id && b.id === u.cpid) : OW && d.length === 1 && u.sid ? d[0] : null;
      if ((OW && (u.sat = c.at || u.sat), !h || u.done || (!OW && !RvN(u, h)))) continue;
      !u.cpid && h.id && (u.cpid = h.id);
      h.ci && u.cci !== h.ci && (u.cci = h.ci);
      /* 20.12 step 3 part 3: a copy linked to the server journal that answers takes its date from the server only (JKsy); the coach's sets still when the pack revision grows */ JKnc(
        u,
        h,
      );
      if (JKon(u)) {
        if (RvN(u, h) === !0) {
          const m0 = l(u),
            f = { name: h.n, items: tc(h), rh: RcH(h), crv: h.rv };
          f.co = PcS(f.items);
          Object.assign(u, f);
          l(u) !== m0 && ((u.upd = Date.now()), i++);
        }
        continue;
      }
      const m = l(u),
        f = { date: h.d, name: h.n, items: tc(h), rh: RcH(h) };
      h.rv && (f.crv = h.rv);
      f.co = PcS(f.items);
      const CK = l(f),
        V = RvN(u, h);
      /* coach version unchanged since received: keep the client's own edits */ /* bug 16.12 (coach «Ан»): the check by sets alone (co) took a changed comment or date as «unchanged» and skipped it for good; rh = hash of the whole coach version (date, name, sets, comments) */ /* order: del (RM) → match by id → version: rv vs crv when both known (equal = keep the client's edits), else rh / ck / co → day taken (NW, CF) */ if (
        V === !1 ||
        (V === null &&
          (u.rh
            ? u.rh === f.rh
            : u.ck
              ? u.ck === CK
              : u.co && JSON.stringify(u.co) === JSON.stringify(f.co) && (u.name || "") === (f.name || "")))
      ) {
        /* bug 17.12 (owner «перенесённые тренировки не появились»): the coach version is known but its date never reached the copy (a move blocked by her own plan, or remembered by the old co / ck check) → only the coach date is applied when the client did not move it herself (mv, kept since 08.12 = rcv); her other edits stay */ if (
          NcSt(u, h)
        ) {
          if (TK(u, h.d)) u.cfd !== h.d && ((u.cfd = h.d), CF.push([h.d, u.date]));
          else (delete u.cfd, MV.push(h.d), (u.date = h.d), (u.upd = Date.now()), i++);
        }
        (h.rv < u.crv || (u.ck = CK), V === null && f.crv && (u.crv = f.crv));
        continue;
      }
      f.ck = CK;
      if (l(f) === m) f.crv && ((u.crv = f.crv), (u.rh = f.rh));
      else {
        if (f.date !== u.date && TK(u, f.date)) {
          const want = f.date;
          ((f.date = u.date), u.cfd !== want && ((u.cfd = want), CF.push([want, u.date])));
        } else delete u.cfd;
        l(f) !== m
          ? (f.date !== u.date && MV.push(f.date), Object.assign(u, f), (u.upd = Date.now()), i++)
          : f.crv && !u.cfd && ((u.crv = f.crv), (u.rh = f.rh));
      }
    }
  }
  XN.size &&
    RlkS(
      Object.entries(s.r)
        .filter(([r]) => XN.has(r))
        .map(([r, c]) => [r, +(c && c.at) || 0]),
    );
  (He(),
    RM.length && (o.plans = o.plans.filter(r => !RM.includes(r))),
    o.plans.sort((r, c) => (r.date < c.date ? -1 : 1)),
    jt(),
    RM.length
      ? (A(),
        tt(
          RM.length === 1
            ? a("Тренер удалил тренировку") + " «" + (RM[0].name || a("Тренировка")) + "» · " + E(RM[0].date)
            : a("Тренер удалил тренировки: ") + RM.length,
        ))
      : CF.length
        ? (A(),
          tt(
            a("Тренер перенёс тренировку на ") +
              E(CF[0][0]) +
              a(", но на этот день у вас уже есть свой план — тренировка осталась на ") +
              E(CF[0][1]) +
              a(". Перенесите её сами или удалите лишний план."),
          ))
        : i &&
          (A(),
          tt(
            MV.length === 1 && i === 1
              ? a("Тренер перенёс тренировку на ") + E(MV[0])
              : a("Тренер обновил план") + (i > 1 ? ": " + TrN(i) : ""),
          )));
}
async function hu(t, e) {
  const n = () =>
    H(
      "<h3>" +
        a("Не удалось открыть неделю") +
        '</h3><p class="muted">' +
        a("Ссылка устарела или сервер недоступен. Попросите тренера отправить её ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Понятно") +
        "</button>",
      "err",
    );
  if (!Ot) return n();
  try {
    const s = await _t("/api/mplan/get", { id: t.slice(1) }),
      i = s && s.plan && s.plan.w;
    if (typeof i != "string" || i[0] !== "W") return n();
    ((o._wsid = t.slice(1)), (o._wsat = s.at || 0));
    const l = await Hn(i.slice(1)),
      r = (Array.isArray(l && l.wk) ? l.wk : []).slice(0, 60).map(Ro).filter(Boolean);
    if (!r.length) return n();
    o._recvW = {
      list: r,
      h: e,
      c: Y(l.c, 40),
      sid: o._wsid,
      at: o._wsat,
      del: Array.isArray(l.del) ? l.del.slice(0, 200).map(String) : [],
    };
    if (s.own || RcOwn("w" + o._wsid)) return H(gu(1), "recvW");
    RcGo("w");
  } catch {
    n();
  }
}
function gu(PV) {
  const t = o._recvW,
    e = !PV && t.list.some(n => o.plans.some(s => s.date === n.d && !s.who));
  const PG = t.list.length > 1 && Math.round((z(t.list[t.list.length - 1].d) - z(t.list[0].d)) / 864e5) > 7;
  return (
    (PV ? a('<div class="demo"><span>Так план увидит клиент, когда откроет ссылку.</span></div>') : "") +
    '<div class="eyebrow">' +
    (PG
      ? t.c
        ? a("Программа тренировок от тренера: ") + y(t.c)
        : a("Тренер прислал программу тренировок")
      : t.c
        ? a("Тренировки на неделю от тренера: ") + y(t.c)
        : a("Тренер прислал тренировки на неделю")) +
    '</div><h1 style="margin:6px 0 12px">' +
    TrN(t.list.length) +
    "</h1>" +
    t.list
      .map(
        n =>
          '<details class="wkrecv"><summary><b>' +
          La(n.d) +
          "</b><span>" +
          y(n.n || a("Тренировка")) +
          " · " +
          n.i.length +
          " " +
          a("упр.") +
          '</span></summary><ol class="plan-list">' +
          n.i
            .map(
              (s, i) =>
                "<li>" +
                Ni(n.i, i) +
                "<b>" +
                (ce(s[0]) ? "❤️ " : i + 1 + ". ") +
                y(s[0]) +
                "</b>" +
                ri(s[0]) +
                (s[2] ? '<span class="cm">' + y(s[2]) + "</span>" : "") +
                (ce(s[0]) ? "" : Vs(s[1], null, s[0], void 0, (n.lb || []).includes(i) ? "lb" : "kg")) +
                "</li>",
            )
            .join("") +
          "</ol></details>",
      )
      .join("") +
    (e ? '<p class="note">' + a("На эти дни у вас уже есть планы — они будут заменены.") + "</p>" : "") +
    (!PV && RcDn(t).length
      ? '<p class="note">' + a("Прошлая программа тренера будет заменена — удалится будущих тренировок: ") + RcDn(t).length + "</p>"
      : "") +
    (PV
      ? '<button class="btn wide" style="margin-top:14px" data-a="close">' + a("Закрыть") + "</button>"
      : '<button class="btn primary wide" style="margin-top:14px" data-a="racw">' +
        a("Добавить все в мои планы") +
        '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
        a("Не сейчас") +
        "</button>")
  );
}
function Xi(t, e) {
  const n = o.plans.find(s => s.date === t.d && !s.who);
  return (
    (e ? a('<div class="demo"><span>Так план увидит клиент, когда откроет ссылку.</span></div>') : "") +
    '<div class="eyebrow">' +
    (t.c ? a("Тренер ") + y(t.c) : a("Тренер")) +
    a(' прислал тренировку</div><h1 style="margin:6px 0 4px">') +
    y(t.n || a("Тренировка")) +
    '</h1><p class="muted" style="margin:0 0 14px">' +
    La(t.d) +
    '</p><div class="plan"><ol class="plan-list">' +
    t.i
      .map(
        (s, i) =>
          "<li>" +
          Ni(t.i, i) +
          "<b>" +
          (ce(s[0]) ? "❤️ " : i + 1 + ". ") +
          y(s[0]) +
          "</b>" +
          ri(s[0]) +
          (s[2] ? '<span class="cm">' + y(s[2]) + "</span>" : "") +
          (ce(s[0]) ? "" : Vs(s[1], null, s[0], void 0, (t.lb || []).includes(i) ? "lb" : "kg")) +
          "</li>",
      )
      .join("") +
    "</ol></div>" +
    (n && !e
      ? a('<p class="note">На этот день у вас уже есть план «') + y(n.name || a("Тренировка")) + a("». Он будет заменён.</p>")
      : "") +
    (e
      ? a('<button class="btn wide" style="margin-top:16px" data-a="close">Закрыть</button>')
      : de("coach")
        ? '<div class="kbnote" style="margin:16px 0 0"><b>👤 ' +
          a("Это план для клиента?") +
          '</b><p class="muted" style="margin:4px 0 8px;font-size:13px">' +
          a("Выберите клиента — план сохранится в его карточке, и вы сможете отправить его клиенту.") +
          '</p><input class="field" id="rcn" maxlength="30" placeholder="' +
          a("Имя клиента") +
          '" style="font:600 16px var(--body)">' +
          (je().length
            ? '<div class="addpills" style="margin-top:8px">' +
              je()
                .map(s => '<button data-a="rcpick" data-x="' + y(s) + '">' + Ma + y(s) + "</button>")
                .join("") +
              "</div>"
            : "") +
          '<div class="err" id="rcerr"></div><button class="btn primary wide" style="margin-top:10px" data-a="raccc">' +
          a("Сохранить как план клиента") +
          '</button></div><button class="btn wide" style="margin-top:10px" data-a="racc">' +
          a("Добавить в мои планы") +
          '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
          a("Не сейчас") +
          "</button>"
        : a(
            '<button class="btn primary wide" style="margin-top:16px" data-a="racc">Добавить в мои планы</button><button class="btn wide" style="margin-top:8px" data-a="close">Не сейчас</button>',
          ))
  );
}
function mu(t) {
  const e = Qn(t.sets),
    n = ye(t.sets, t.bw),
    s = [a("Отчёт о тренировке") + (t.pname ? " «" + t.pname + "»" : "") + ", " + E(q(t.s))];
  for (const [l, r] of e) {
    const c = r.filter(d => !d[3]),
      p = t.plan ? t.plan.find(d => d.x === l) : null;
    (s.push("", (o.ex[l] || "?") + (p ? a(" (план ") + Br(p) + ")" : "")),
      s.push(
        c.length
          ? c.map((d, u) => u + 1 + ") " + Nt(d[1]) + "×" + d[2] + (d[5] ? " (" + d[5] + ")" : "")).join(", ")
          : a("только разминка"),
      ),
      t.notes && t.notes[l] && s.push("💬 " + t.notes[l]));
  }
  if (t.plan) for (const l of t.plan) e.has(l.x) || s.push("", (o.ex[l.x] || "?") + a(": не выполнено"));
  const i = Le([...Wt(t.sets).values()]);
  return (
    s.push(
      "",
      a("Общий тоннаж: ") + oe(n.t) + " " + Z() + a(" · рабочих подходов: ") + n.n,
      a("Время тренировки: ") + Mt((t.e || t.s) - t.s) + (i ? a(" · средний отдых: ") + St(i.avg) : ""),
    ),
    s.join(`
`)
  );
}
async function fs(t) {
  for (let e = 0; e < 3; e++) {
    try {
      const n = await Promise.race([
        _t("/api/mplan/put", { plan: t }),
        new Promise((s, i) => setTimeout(() => i(new Error("timeout")), 8e3)),
      ]);
      if (n && n.id) return n.id;
      n && n.error && n.error;
    } catch {}
    await new Promise(n => setTimeout(n, 700 * (e + 1)));
  }
  return null;
}
