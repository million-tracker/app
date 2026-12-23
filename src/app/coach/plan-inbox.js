/* Coach plans arrive by themselves (owner 11.12): no «Прийняти», notices stay until «Закрити». NTF = [{k, t:"p" client got a coach plan | "g" coach: client received, at, c coach, n client, ids, d0, d1, m, rp, x closed}] */
const NtT = x => x[Q === "uk" ? 1 : Q === "en" ? 2 : 0] || x[0];
try {
  localStorage.getItem("tb_ntf0") || localStorage.setItem("tb_ntf0", String(Date.now()));
} catch {}
let NTF = (() => {
  try {
    const v = JSON.parse(localStorage.getItem("tb_ntf") || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
})();
function NtSv() {
  const now = Date.now();
  NTF = NTF.filter(n => n && n.k && (!n.x || now - n.x < 60 * 864e5))
    .sort((x, v) => v.at - x.at)
    .slice(0, 40);
  const s = JSON.stringify(NTF);
  try {
    localStorage.setItem("tb_ntf", s);
  } catch {}
  try {
    Ot && ht && nt.set("ntf", s);
  } catch {}
}
function NtMg(L) {
  if (!Array.isArray(L)) return 0;
  let ch = 0;
  for (const n of L) {
    if (!n || typeof n.k != "string") continue;
    const m = NTF.find(x => x.k === n.k);
    if (!m) {
      NTF.push(n);
      ch = 1;
    } else if (n.x && !m.x) {
      m.x = n.x;
      ch = 1;
    }
  }
  return ch;
}
async function NtLd() {
  if (NtLd._d || !Ot || !ht) return;
  NtLd._d = 1;
  try {
    const r = await nt.get(["ntf"]);
    NtMg(zt(r && r.ntf, [])) && (NtSv(), A());
  } catch {
    NtLd._d = 0;
  }
}
function NtAdd(n) {
  const m = NTF.find(x => x.k === n.k);
  if (m) {
    if (!m.x) return;
    (Object.assign(m, n), delete m.x);
  } else NTF.push(n);
  NtSv();
}
/* one card for a series: the workouts of one program sent workout by workout (GSPx 15.12, removed 16.12: the program goes as one link again; kept for series already received, pack field g = program id) join one open card instead of N cards on the home screen; other plans keep their own cards; ks = the joined link keys */
function NtSer(n) {
  const t = Date.now(),
    hit = NTF.find(x => x.k === n.k || (x.ks || []).includes(n.k));
  if (hit && hit.k !== n.k) return;
  if (hit || !/^p:w/.test(n.k)) return NtAdd(n);
  const m = n.g && NTF.find(x => x.t === "p" && !x.x && x.g === n.g && x.c === n.c);
  if (!m) return NtAdd(n);
  ((m.ks = [...(m.ks || []), n.k].slice(-30)),
    (m.ids = [...new Set([...(m.ids || []), ...(n.ids || [])])].slice(0, 60)),
    (m.m = m.ids.length));
  const D = [m.d0, m.d1, n.d0, n.d1].filter(Boolean).sort();
  ((m.d0 = D[0] || ""),
    (m.d1 = D[D.length - 1] || ""),
    (m.rp = [...(m.rp || []), ...(n.rp || [])].sort((x, v) => (x[0] < v[0] ? -1 : 1)).slice(0, 20)),
    (m.at = t),
    NtSv());
}
function NtRng(n) {
  return (
    (n.m ? n.m + " " + (Q === "en" && n.m === 1 ? "workout" : a("трен.")) : "") +
    (n.d0 ? (n.m ? " · " : "") + E(n.d0) + (n.d1 && n.d1 !== n.d0 ? " – " + E(n.d1) : "") : "")
  );
}
function NtC(n) {
  if (n.t === "m" || n.t === "mg") return NtCM(n);
  const p = n.t === "p",
    ttl = p
      ? n.c && n.c !== "-"
        ? NtT(["Новый план от тренера: ", "Новий план від тренера: ", "Your coach "]) + y(n.c) + NtT([".", ".", " sent a plan."])
        : NtT(["Тренер отправил план.", "Тренер надіслав план.", "Your coach sent a plan."])
      : NtT(["План доставлен: ", "План доставлено: ", "Plan delivered: "]) + y(n.n || ""),
    sub = p
      ? NtT([
          "Нажмите, чтобы ознакомиться. Принимать ничего не нужно.",
          "Натисніть, щоб ознайомитися. Приймати нічого не потрібно.",
          "Tap to view. Nothing to accept.",
        ])
      : NtT([
          "План уже в приложении клиента. Нажмите, чтобы открыть карточку.",
          "План уже в застосунку клієнта. Натисніть, щоб відкрити картку.",
          "The plan is in the client’s app. Tap to open the client card.",
        ]),
    rp =
      p && Array.isArray(n.rp) && n.rp.length
        ? '<span class="ntr">' +
          NtT(["Заменён ваш план: ", "Замінено ваш план: ", "Replaced your plan: "]) +
          n.rp
            .slice(0, 3)
            .map(r => "«" + y(r[1] || a("Тренировка")) + "» · " + E(r[0]))
            .join(", ") +
          (n.rp.length > 3
            ? NtT([" и ещё " + (n.rp.length - 3), " та ще " + (n.rp.length - 3), " and " + (n.rp.length - 3) + " more"])
            : "") +
          "</span>"
        : "";
  return (
    '<div class="ntc" data-k="' +
    y(n.k) +
    '"><button class="ntb" data-a="ntopen" data-x="' +
    y(n.k) +
    '"><span class="nti" aria-hidden="true">' +
    (p ? "🏋️" : "✅") +
    '</span><span class="ntt"><b>' +
    ttl +
    "</b><span>" +
    sub +
    "</span>" +
    (NtRng(n) ? '<span class="ntm">' + NtRng(n) + "</span>" : "") +
    rp +
    '</span></button><button class="ntx" data-a="ntclose" data-x="' +
    y(n.k) +
    '">' +
    NtT(["Закрыть", "Закрити", "Close"]) +
    "</button></div>"
  );
}
function NtB() {
  if (o.act) return "";
  const c = o.home === "coach";
  if (c && !RC()) return "";
  const L = NTF.filter(n => !n.x && (c ? n.t === "g" || n.t === "mg" : n.t === "p" || n.t === "m")).sort((x, v) => v.at - x.at),
    S = c && SRV.length ? SrvB() : "";
  return L.length || S ? '<div class="ntl">' + S + L.map(NtC).join("") + "</div>" : "";
}
function NtS(n) {
  const P = (n.ids || [])
    .map(i => o.plans.find(p => p.id === i && !p.who))
    .filter(Boolean)
    .sort((x, v) => (x.date < v.date ? -1 : 1));
  return (
    "<h3>" +
    (n.c && n.c !== "-"
      ? NtT(["Новый план от тренера: ", "Новий план від тренера: ", "Your coach "]) + y(n.c) + NtT(["", "", " sent a plan"])
      : NtT(["Тренер отправил план", "Тренер надіслав план", "Your coach sent a plan"])) +
    '</h3><p class="muted" style="margin:4px 0 12px">' +
    NtT([
      "Тренировки уже в вашем календаре — принимать ничего не нужно.",
      "Тренування вже у вашому календарі — приймати нічого не потрібно.",
      "The workouts are already in your calendar — nothing to accept.",
    ]) +
    "</p>" +
    (P.length
      ? '<div class="ntpl">' +
        P.map(
          p =>
            '<button class="ntp" data-a="pview" data-x="' +
            y(p.id) +
            '"><b>' +
            E(p.date) +
            "</b><span>" +
            y(p.name || a("Тренировка")) +
            " · " +
            p.items.length +
            " " +
            a("упр.") +
            (p.done ? " · ✓" : "") +
            '</span><i aria-hidden="true">›</i></button>',
        ).join("") +
        "</div>"
      : '<p class="note">' +
        NtT([
          "Этих тренировок уже нет в календаре.",
          "Цих тренувань уже немає в календарі.",
          "These workouts are no longer in your calendar.",
        ]) +
        "</p>") +
    (Array.isArray(n.rp) && n.rp.length
      ? '<p class="note">' +
        NtT([
          "На эти дни ваши планы заменены планом тренера: ",
          "На ці дні ваші плани замінено планом тренера: ",
          "Your plans on these days were replaced by the coach’s plan: ",
        ]) +
        n.rp.map(r => "«" + y(r[1] || a("Тренировка")) + "» · " + E(r[0])).join(", ") +
        "</p>"
      : "") +
    '<button class="btn wide" style="margin-top:14px" data-a="close">' +
    NtT(["Готово", "Готово", "Done"]) +
    "</button>"
  );
}
/* coach menus (owner 12.12, «План тренера заменяет все свои планы: тренировок и питание»): a menu from a link m<id> or the inbox replaces the own menu by itself.
   MNA = accepted menu ids (CloudStorage «mpa»): the same menu again never overwrites the client's edits. Facts stay: eaten meals and written-in products of today and of the last 7 days are kept in fx_<date>,
   today's overrides of not-eaten meals and fx_ of future dates are dropped (they would cover the coach menu). The old own menu goes to tb_mpprev_me («Вернуть», mpundo). */
let MNA = [];
async function MnLd() {
  if (MnLd._d) return;
  /* 23.12: a failed read is an error for the caller, not «no menus accepted yet» — that let an old coach menu replace the client's edits and shortened the saved list; the inbox item stays and is taken on the next try */
  const r = await nt.get(["mpa"]),
    v = zt(r && r.mpa, []);
  (Array.isArray(v) && (MNA = [...new Set([...MNA, ...v.map(String)])].slice(0, 60)), (MnLd._d = 1));
}
function MnOwn(id) {
  return !!id && (o.mp.list || []).some(x => x.who != null && x.sid === id);
}
function MnFix(u, N) {
  const t = mt(),
    D = [0, 1, 2, 3, 4, 5, 6].map(i => q(dt(new Date(), -i)));
  for (const d of D) {
    const w = (z(d).getDay() + 6) % 7,
      E = FXm(u, w, d),
      lg = FLg(d),
      pa = d < t && !lg,
      eat = lg ? Cl(d) : [],
      nl = (N.d[w] || []).length;
    if (pa) {
      const X = o.eatT && o.eatT[d];
      (X && X.v) || FXt(d);
    }
    if (
      pa ? !E.some(m => m.i && m.i.length) : !eat.length && !E.some(m => (m.i || []).some(x => FAk(x, d))) && !(d === t && o.fx && o.fx[d])
    )
      continue;
    const v = FXg(d),
      J0 = JSON.stringify(v),
      C = x => JSON.parse(JSON.stringify(x || []));
    pa &&
      (() => {
        for (let f = 0; f < nl; f++) (!E[f] || !(E[f].i || []).length) && (v.m[f] = []);
      })();
    E.forEach((m, f) => {
      const all = pa ? !!(m.i || []).length : eat.includes(f) || FAo(m, f, d),
        st = (m.i || []).filter(x => FAk(x, d));
      if (all && f < nl) v.m[f] = C(m.i);
      else if (all || (st.length && (d === t || f >= nl))) (delete v.m[f], v.x.push(...C(all ? m.i : st)));
      else if (st.length) v.m[f] = C(st);
      else d === t && delete v.m[f];
    });
    Object.keys(v.m).forEach(f => {
      +f >= nl && delete v.m[f];
    });
    const J1 = JSON.stringify(v);
    J1 !== J0 && nt.set("fx_" + d, Object.keys(v.m).length + v.x.length ? J1 : "");
  }
}
async function MnFxF() {
  const t = mt();
  Object.keys(o.fx || {}).forEach(d => {
    d > t && (delete o.fx[d], nt.del("fx_" + d));
  });
  let K = [];
  try {
    K =
      se && se.getKeys
        ? await new Promise(r => {
            try {
              se.getKeys((e, u) => r(e || !Array.isArray(u) ? [] : u));
            } catch {
              r([]);
            }
          })
        : Object.keys(localStorage)
            .filter(k => k.startsWith("tb_"))
            .map(k => k.slice(3));
  } catch {}
  for (const k in he) K.push(k);
  for (const k of new Set(K)) {
    const m = /^fx_(\d{4}-\d{2}-\d{2})$/.exec(k);
    m && m[1] > t && nt.del(k);
  }
}
async function MnAuto(i, m, ui) {
  await MnLd();
  const id = String(m.id || ""),
    u = o.mp.me,
    full = x => !!x && (x.d || []).some(L => (L || []).some(z0 => z0.i && z0.i.length)),
    acc = ((!!id && MNA.includes(id)) || (!!m.h && o.seen.includes(m.h))) && full(u);
  let n = null;
  if (!acc) {
    const had = full(u) && !(id && u.mid === id) && !u.from,
      N = { d: i.d };
    if (had) {
      try {
        localStorage.setItem(no(u), JSON.stringify({ t: u.t, d: u.d, name: u.name || "", from: u.from || "", c: 1 }));
      } catch {}
    }
    u && MnFix(u, N);
    ((o.mp.me = Object.assign(ba("me"), { name: i.name, t: i.t, d: i.d, from: i.c || "-", mid: id || void 0, cci: i.ci || void 0 })),
      mn(o.mp.me),
      MnFxF().catch(ErB));
    id && ((MNA = [id, ...MNA.filter(x => x !== id)].slice(0, 60)), nt.set("mpa", JSON.stringify(MNA)));
    n = { k: "m:" + (id || m.h), t: "m", at: Date.now(), c: String(i.c || "").slice(0, 40), nm: String(i.name || "").slice(0, 30) };
    had && (n.ro = String(u.name || "").slice(0, 30) || "-");
    NTF.forEach(x => {
      x.t === "m" && x.k !== n.k && (x.x = 1);
    });
    NtAdd(n);
  }
  m.h && ((o.seen = [m.h, ...o.seen.filter(x => x !== m.h)].slice(0, 30)), nt.set("seen", JSON.stringify(o.seen)));
  if (ui) {
    ((o._recvM = null),
      NtHp("ok"),
      W(),
      (o.home = "me"),
      (o.tab = "food"),
      (o.msel = "me"),
      (o.fsec = null),
      (o.mday = ta()),
      A(),
      window.scrollTo(0, 0),
      tt(NtT(["Меню тренера уже в вашем питании", "Меню тренера вже у вашому харчуванні", "Your coach’s meal plan is in Nutrition"]), 2e3));
  }
  return n;
}
function NtCM(n) {
  const m = n.t === "m",
    ttl = m
      ? n.c && n.c !== "-"
        ? NtT(["Новое меню от тренера: ", "Нове меню від тренера: ", "Your coach "]) + y(n.c) + NtT([".", ".", " sent a meal plan."])
        : NtT(["Тренер отправил меню.", "Тренер надіслав меню.", "Your coach sent a meal plan."])
      : NtT(["Меню доставлено: ", "Меню доставлено: ", "Meal plan delivered: "]) + y(n.n || ""),
    sub = m
      ? NtT([
          "Нажмите, чтобы открыть. Принимать ничего не нужно.",
          "Натисніть, щоб відкрити. Приймати нічого не потрібно.",
          "Tap to open. Nothing to accept.",
        ])
      : NtT([
          "Меню уже в приложении клиента. Нажмите, чтобы открыть карточку.",
          "Меню вже в застосунку клієнта. Натисніть, щоб відкрити картку.",
          "The meal plan is in the client’s app. Tap to open the client card.",
        ]),
    nm = n.nm ? '<span class="ntm">«' + y(n.nm) + "»</span>" : "",
    rp =
      m && n.ro
        ? '<span class="ntr">' +
          NtT(["Заменено ваше меню", "Замінено ваше меню", "Replaced your meal plan"]) +
          (n.ro !== "-" ? " «" + y(n.ro) + "»" : "") +
          "</span>"
        : "";
  return (
    '<div class="ntc" data-k="' +
    y(n.k) +
    '"><button class="ntb" data-a="ntopen" data-x="' +
    y(n.k) +
    '"><span class="nti" aria-hidden="true">' +
    (m ? "🥗" : "✅") +
    '</span><span class="ntt"><b>' +
    ttl +
    "</b><span>" +
    sub +
    "</span>" +
    nm +
    rp +
    '</span></button><button class="ntx" data-a="ntclose" data-x="' +
    y(n.k) +
    '">' +
    NtT(["Закрыть", "Закрити", "Close"]) +
    "</button></div>"
  );
}
async function MnGot(nm) {
  const L = (o.mp.list || []).filter(t => t.who != null && t.sid && t.sent && !t.got && (!nm || I(t.who, nm)));
  if (!L.length || Date.now() - (MnGot._t || 0) < 2e4) return;
  MnGot._t = Date.now();
  let r = null;
  try {
    r = await _t("/api/mplan/got", { ids: [...new Set(L.map(t => t.sid))].slice(0, 60) });
  } catch {
    return;
  }
  if (!r || !r.g) return;
  let t0 = Date.now();
  try {
    t0 = +localStorage.getItem("tb_ntf0") || t0;
  } catch {}
  let ch = 0;
  L.forEach(t => {
    const g = +r.g[t.sid] || 0;
    if (!g) return;
    ((t.got = g * 1e3), eo(t));
    const kk = "mg:" + t.sid;
    t.sent >= t0 - 6e4 &&
      !NTF.some(x => x.k === kk) &&
      (NTF.push({ k: kk, t: "mg", at: t.got, n: String(t.who || "").slice(0, 30), nm: String(t.name || "").slice(0, 30) }), (ch = 1));
  });
  ch && (NtSv(), A());
}
/* own link of the coach (his client's plan): preview only, never into own plans */
function RcOwn(code) {
  return !!code && o.plans.some(p => p.who && LkA(p).includes(code));
}
/* accept a coach plan/week without a screen: the same rules as «Додати» (RcD replaces the coach's earlier program, ec, isolation); ui = it came from a link the user just opened */
function RcAuto(k, t, ui, bk) {
  const L0 = k === "w" ? t.list : [t.o];
  if (!L0 || !L0.length) return null;
  t.sid && RlkA(t.sid, t.at);
  const cd = t.sid ? (k === "w" ? "w" : "s") + t.sid : "h" + t.h,
    rc = t.sid ? cd : "",
    RD = L0.filter(d => RdHas(d, rc, t.at || 0)),
    L = L0.filter(d => !RD.includes(d) && !(d.id && o.hist.some(h => h.cpid === d.id))),
    B0 = new Set(o.plans.map(p => p.id)),
    KP = new Set(),
    RR = [];
  k === "w" && RcD(t);
  L.forEach(d => {
    RR.push(...ec(d, t.sid ? (k === "w" ? { wsid: t.sid, sat: t.at || 0 } : { sid: t.sid, sat: t.at || 0 }) : null, KP));
  });
  const rp = RR.filter(p => !/^pdemo/.test(String(p.id)) && !(rc && LkA(p).includes(rc)) && !(p.cpid && L.some(d => d.id === p.cpid)))
    .sort((x, v) => (x.date < v.date ? -1 : 1))
    .map(p => [p.date, String(p.name || "").slice(0, 60)]);
  (o.plans.sort((e, n) => (e.date < n.date ? -1 : 1)),
    jt(),
    (o.seen = [t.h, ...o.seen.filter(x => x !== t.h)].slice(0, 30)),
    nt.set("seen", JSON.stringify(o.seen)));
  const P = o.plans.filter(p => !p.who && !B0.has(p.id)),
    D = P.map(p => p.date).sort();
  if (!P.length) {
    EmX();
    if (ui) {
      ((o._recv = o._recvW = null),
        (o._rdR = RD.length ? { k, t } : null),
        W(),
        (o.home = "me"),
        (o.tab = "train"),
        A(),
        H(RdV(RD.length), "rdel"));
    }
    return null;
  }
  const n = {
    k: "p:" + cd,
    t: "p",
    at: Date.now(),
    c: String((k === "w" ? t.c : t.o.c) || "").slice(0, 40),
    ids: P.map(p => p.id).slice(0, 60),
    m: P.length,
    d0: D[0] || "",
    d1: D[D.length - 1] || "",
    rp: rp.slice(0, 20),
  };
  (t.g && (n.g = t.g),
    NtSer(n),
    EmX(),
    setTimeout(() => {
      nc(!0).catch(ErB);
    }, 1500));
  /* deleted before and in the calendar again (bk = «Put them back») → the journal must not hide them any more */
  JKshow(P.filter(p => bk || (p.cpid && RDL.some(z => z[1] === String(p.cpid)))));
  P.some(p => p.pgk && !p.pgk.s) &&
    setTimeout(() => {
      JKsy().catch(ErB);
    }, 2500);
  if (ui) {
    ((o._recv = o._recvW = null),
      NtHp("ok"),
      W(),
      (o.home = "me"),
      (o.tab = "train"),
      A(),
      window.scrollTo(0, 0),
      tt(NtT(["План тренера уже в календаре", "План тренера вже в календарі", "Your coach’s plan is in your calendar"]), 2e3));
  }
  return n;
}
/* Plans the client deleted never come back from the same link (owner 12.12). RDL = [[code s…/w… or "", coach plan id, hash of the received version (rh; a plan received before 12.12: "c"+hash of name + sets co), link version at (only when neither exists), deleted at, date+name hash when no id]], local tb_rdl + CloudStorage rdl, 180 days, ≤200 */
let RDL = (() => {
  try {
    const v = JSON.parse(localStorage.getItem("tb_rdl") || "[]");
    return Array.isArray(v) ? v.filter(Array.isArray) : [];
  } catch {
    return [];
  }
})();
const RcH = d => Js(JSON.stringify([d.d, d.n || "", d.i, d.lb || []])),
  RvN = (u, h) => (h && h.rv > 0 && u.crv > 0 ? h.rv > u.crv : null),
  RdC = p => (p.wsid ? "w" + p.wsid : p.sid ? "s" + p.sid : ""),
  RdN = (d, n) => Js(d + "|" + String(n || "").slice(0, 60)),
  RdK = (n, co) => "c" + Js(JSON.stringify([String(n || "").slice(0, 60), (co || []).map(e => [String(e[0] || "").toLowerCase(), e[1]])])),
  RdKd = d =>
    RdK(
      d.n,
      d.i.map(e => [e[0], (Array.isArray(e[1]) ? e[1] : []).map(n => [+n[0] || 0, +n[1] || 0, n[2] === 2 ? 2 : n[2] ? 1 : 0])]),
    );
function RdSv() {
  const now = Date.now(),
    M = new Map();
  for (const x of RDL) {
    if (!Array.isArray(x) || typeof x[0] != "string" || !(now - (+x[4] || 0) < 180 * 864e5)) continue;
    const kk = x[0] + "|" + x[1] + "|" + x[2] + "|" + (x[5] || ""),
      m = M.get(kk);
    (!m || (+x[4] || 0) > (+m[4] || 0)) && M.set(kk, x);
  }
  RDL = [...M.values()].sort((x, v) => v[4] - x[4]).slice(0, 200);
  const s = JSON.stringify(RDL);
  try {
    localStorage.setItem("tb_rdl", s);
  } catch {}
  try {
    Ot && ht && nt.set("rdl", s);
  } catch {}
}
function RdLd() {
  return !Ot || !ht
    ? Promise.resolve()
    : RdLd._p ||
        (RdLd._p = (async () => {
          try {
            const r = await nt.get(["rdl"]),
              L = zt(r && r.rdl, []);
            Array.isArray(L) && L.length && ((RDL = RDL.concat(L.filter(Array.isArray))), RdSv());
          } catch {
            RdLd._p = null;
          }
        })());
}
/* the client deletes a plan that came from a coach */
function RdAdd(p) {
  JKhide(p);
  if (!p || p.who || !(p.sid || p.wsid || p.cpid || (p.from && p.from !== "-"))) return;
  (RDL.push([
    RdC(p),
    String(p.cpid || ""),
    p.rh || (Array.isArray(p.co) ? RdK(p.name, p.co) : ""),
    +p.sat || 0,
    Date.now(),
    p.cpid ? "" : RdN(p.date, p.name),
  ]),
    RdSv());
}
function RdHas(d, rc, at) {
  const id = String(d.id || ""),
    h = RcH(d),
    hc = RdKd(d),
    nd = RdN(d.d, d.n);
  return RDL.some(
    x => x[0] === rc && x[1] === id && (x[2] ? x[2] === h || x[2] === hc : (id || x[5] === nd) && (!at || !x[3] || at <= x[3])),
  );
}
function RdV(nd) {
  return (
    "<h3>" +
    (nd
      ? NtT(["Эти тренировки вы удалили", "Ці тренування ви видалили", "You deleted these workouts"])
      : NtT(["Эти тренировки уже выполнены", "Ці тренування вже виконано", "These workouts are already done"])) +
    '</h3><p class="muted" style="margin:4px 0 12px">' +
    (nd
      ? NtT([
          "Повторное открытие той же ссылки их не возвращает. Новый план от тренера придёт как обычно.",
          "Повторне відкриття того самого посилання їх не повертає. Новий план від тренера прийде як зазвичай.",
          "Opening the same link again does not bring them back. A new plan from your coach arrives as usual.",
        ])
      : NtT([
          "Они уже в истории — второй раз в календарь не добавляются.",
          "Вони вже в історії — вдруге в календар не додаються.",
          "They are in your history — they are not added to the calendar again.",
        ])) +
    "</p>" +
    (nd
      ? '<button class="btn wide" data-a="rdback">' + NtT(["Вернуть в календарь", "Повернути в календар", "Put them back"]) + "</button>"
      : "") +
    '<button class="btn wide ' +
    (nd ? "ghost" : "") +
    '" style="margin-top:8px" data-a="close">' +
    NtT(["Готово", "Готово", "Done"]) +
    "</button>"
  );
}
function NtHp(x) {
  try {
    k(x);
  } catch {}
}
/* the link was opened again: plans already here → show them, deleted → add again */
function RcGo(k) {
  return RdLd().then(() => RcGo0(k));
}
function RcGo0(k) {
  const t = k === "w" ? o._recvW : o._recv;
  if (!t) return;
  const cd = t.sid ? (k === "w" ? "w" : "s") + t.sid : "",
    have = cd ? o.plans.filter(p => !p.who && LkA(p).includes(cd)) : [];
  if (o.seen.includes(t.h) && have.length) {
    o._recv = o._recvW = null;
    const kk = "p:" + cd;
    let n = NTF.find(x => x.k === kk);
    (n ||
      ((n = {
        k: kk,
        t: "p",
        at: Date.now(),
        c: String((k === "w" ? t.c : t.o.c) || "").slice(0, 40),
        ids: have.map(p => p.id),
        m: have.length,
        d0: have[0].date,
        d1: have[have.length - 1].date,
      }),
      NtAdd(n)),
      (o.home = "me"),
      (o.tab = "train"),
      A(),
      H(NtS(n), "ntf"));
    return;
  }
  RcAuto(k, t, 1);
}
/* inbox: plans the coach sent to this account arrive without a link (api /api/inbox/*; 404 = old server → links only) */
async function IbG() {
  if (!Ot || !ht || IbG._r || (IbG._b || 0) > Date.now()) return;
  IbG._r = 1;
  let n = 0;
  try {
    NtLd();
    await RdLd();
    let r = null;
    try {
      r = await _t("/api/inbox/get", { m: 1 });
    } catch (x) {
      / 404$/.test(String(x && x.message)) && (IbG._b = Date.now() + 6 * 36e5);
      return;
    }
    const L0 = Array.isArray(r && r.list) ? r.list.slice(0, 10) : [],
      iM = it => /^m/.test(String((it && it.id) || "")),
      L = [
        ...L0.map((it, i) => [it, i])
          .filter(x => iM(x[0]))
          .sort((x, v) => (+v[0].at || 0) - (+x[0].at || 0) || v[1] - x[1])
          .map(x => x[0]),
        ...L0.filter(it => !iM(it)),
      ],
      ack = [];
    let mD = 0;
    for (const it of L) {
      const id = String((it && it.id) || "");
      if (!/^[sxm][A-Za-z0-9]{6,16}$/.test(id)) continue;
      const h = Js(id);
      if (o.seen.includes(h)) {
        ack.push(id);
        continue;
      }
      if (id[0] === "m") {
        if (mD) {
          const q = id.slice(1);
          ((MNA = [q, ...MNA.filter(x => x !== q)].slice(0, 60)),
            nt.set("mpa", JSON.stringify(MNA)),
            (o.seen = [h, ...o.seen.filter(x => x !== h)].slice(0, 30)),
            nt.set("seen", JSON.stringify(o.seen)),
            ack.push(id));
          continue;
        }
        let mp = it.plan;
        if (!mp || !Array.isArray(mp.d)) {
          try {
            const g = await _t("/api/mplan/get", { id: id.slice(1) });
            if (g && g.own) {
              ack.push(id);
              continue;
            }
            mp = g && g.plan;
          } catch (x) {
            / 404$/.test(String(x && x.message)) && ack.push(id);
            continue;
          }
        }
        const mi = mc(mp);
        if (!mi) {
          ack.push(id);
          continue;
        }
        try {
          ((mi.c = mi.c || Y(it.c, 40)), await MnAuto(mi, { id: id.slice(1), h }), ack.push(id), n++, (mD = 1));
        } catch (e) {
          ErB(e);
        }
        continue;
      }
      let pl = it.plan,
        at = +it.at || 0;
      if (!pl || typeof pl.w != "string") {
        try {
          const g = await _t("/api/mplan/get", { id: id.slice(1) });
          if (g && g.own) {
            ack.push(id);
            continue;
          }
          ((pl = g && g.plan), (at = (g && g.at) || at));
        } catch (x) {
          / 404$/.test(String(x && x.message)) && ack.push(id);
          continue;
        }
      }
      const w = pl && pl.w;
      if (typeof w != "string") {
        ack.push(id);
        continue;
      }
      try {
        if (id[0] === "x") {
          if (w[0] !== "W") {
            ack.push(id);
            continue;
          }
          const l = await Hn(w.slice(1)),
            li = (Array.isArray(l && l.wk) ? l.wk : []).slice(0, 60).map(Ro).filter(Boolean);
          if (!li.length) {
            ack.push(id);
            continue;
          }
          RcAuto("w", {
            list: li,
            h,
            c: Y(l.c || it.c, 40),
            sid: id.slice(1),
            at,
            del: Array.isArray(l.del) ? l.del.slice(0, 200).map(String) : [],
            g: String(l.g || "").slice(0, 24),
          });
        } else {
          const i = await Xs(w);
          if (!i) {
            ack.push(id);
            continue;
          }
          ((i.c = i.c || Y(it.c, 40)), RcAuto("s", { o: i, h, sid: id.slice(1), at }));
        }
        (ack.push(id), n++);
      } catch (e) {
        ErB(e);
      }
    }
    ack.length && _t("/api/inbox/ack", { ids: ack }).catch(() => {});
  } finally {
    IbG._r = 0;
  }
  n && (A(), NtHp("ok"));
}
/* coach: put the link into the client's inbox; 1 = the server delivered it (the client's app takes it on next open, the bot sends a message) */
async function IbS(who, code) {
  if (!Ot || !ht || (IbS._b || 0) > Date.now()) return 0;
  const c = (o.cl || []).find(x => I(x.n, who));
  if (!c) return 0;
  const tok = /^[A-Za-z0-9]{8,24}$/.test(String(c.sh || "")) ? c.sh : "",
    un = ga(Ve(who) || c.u || "");
  if (!tok && !un) return 0;
  try {
    const r = await Promise.race([
      _t("/api/inbox/put", Object.assign({ id: code, c: we(), lk: Ye(code), l: Q }, tok ? { tok } : {}, un ? { un } : {})),
      new Promise((s, j) => setTimeout(() => j(new Error("timeout")), 6e3)),
    ]);
    return r && r.ok && r.to ? 1 : 0;
  } catch (x) {
    / 404$/.test(String(x && x.message)) && (IbS._b = Date.now() + 36e5);
    return 0;
  }
}
