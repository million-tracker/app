async function zc() {
  await Os().catch(() => {});
  await LbL().catch(() => {});
  const t = o.demo
      ? []
      : o.hist
          .slice()
          .sort((p, d) => d.s - p.s)
          .slice(0, 90)
          .map(p => {
            const u = [...Qn(p.sets).entries()]
                .map(([f, b]) => {
                  const v = HU(p, f) ? HU(p, f) === "lb" : o.unit === "lb",
                    x = [o.ex[f] || "?", b.filter(M => !M[3]).map(M => [Math.round(M[1] * 100) / 100, +M[2] || 0])],
                    nw = b.filter(M => M[3]).length;
                  return (
                    v && x.push(1),
                    nw &&
                      ((x[2] = v ? 1 : 0),
                      (x[3] = nw),
                      (x[4] = b.map(M => [Math.round(M[1] * 100) / 100, +M[2] || 0, M[3] === 2 ? 2 : M[3] ? 1 : 0]))),
                    (x.x = f),
                    x
                  );
                })
                .filter(f => f[1].length || f[3]),
              h = [q(p.s), st((p.e || p.s) - p.s), Y(p.pname, 40), p.bw ? Math.round(p.bw * 10) / 10 : 0, u],
              m = Rr(_o(p), f => u[f].x, u.length);
            if (m.length) {
              h.push(m);
              const J = Object.entries(p.rj || {})
                .map(([f, b]) => [u.findIndex(v => v.x === +f), u.findIndex(v => v.x === +b)])
                .filter(([f, b]) => f >= 0 && b >= 0);
              J.length && h.push(J);
            }
            ((h[5] = h[5] || 0), (h[6] = h[6] || 0), (h[7] = p.cpid ? Y(String(p.cpid), 24) : p.from ? 1 : 0));
            return h;
          }),
    e = o.mp && o.mp.me,
    n = e && e.t ? { k: +e.t.k || 0, p: +e.t.p || 0, f: +e.t.f || 0, c: +e.t.c || 0 } : null,
    s = p => Math.round(p * 10) / 10,
    i = {};
  for (const [p, d] of Object.entries(o.eatT || {})) d && (i[p] = [Math.round(d.k), s(d.p), s(d.f), s(d.c)]);
  const l =
      e && !o.demo
        ? e.d.map(p =>
            (VgD(p || []), (p || []).slice(0, 8)).map(d => [
              Y(d.n, 30),
              Math.round(bs(d).k),
              d.i.slice(0, 14).map(u => [Y(u[0], 100), Math.round(u[1]), Math.round(gn(u).k)]),
            ]),
          )
        : null,
    r = o.demo
      ? []
      : Cr()
          .slice(-60)
          .map(p => [q(p.t), s(p.v)]),
    c = {
      v: 1,
      wv: 1,
      n: Y(Wa().first_name, 30),
      un: ha(),
      at: Date.now(),
      g: Fi(""),
      h: t,
      bw: r,
      cw: o.demo ? 0 : +o.bw || 0,
      met: +o.met || 0,
      m: Array.isArray(yt) && !yt._demo ? yt.slice(-20) : [],
      f: { t: n, e: i, d: l, wd: ta() },
      pm: o.demo
        ? []
        : o.plans
            .filter(p => !p.who && (p.sid || p.wsid) && p.mv)
            .slice(-40)
            .map(p => [p.sid || p.wsid, Y(p.name, 60), p.date, p.mv, p.done ? 1 : 0]),
      pp: o.demo
        ? []
        : o.plans
            .filter(p => !p.who && p.cpid && !p.done && p.st !== "done" && p.date >= q(dt(new Date(), -21)))
            .slice(-60)
            .map(p => Y(String(p.cpid), 24)),
    };
  {
    const L = CcL();
    L.length && (c.ci = L);
  }
  c.lb = o.demo ? [] : LbSnap();
  for (; JSON.stringify(c).length > 52e3 && c.h.length > 5;) c.h.pop();
  for (; JSON.stringify(c).length > 56e3 && c.lb.length > 1;) c.lb.pop();
  return c;
}
let Uc = 0;
const ShQk = "tb_shq",
  ShQ = () => {
    try {
      const q = JSON.parse(localStorage.getItem(ShQk) || "[]");
      return Array.isArray(q) ? q.filter(x => x && x.ev && Date.now() - (+x.t || 0) < 3 * 864e5) : [];
    } catch {
      return [];
    }
  },
  ShQs = q => {
    try {
      q.length ? localStorage.setItem(ShQk, JSON.stringify(q.slice(-10))) : localStorage.removeItem(ShQk);
    } catch {}
  },
  ShQa = e => {
    if (!e) return;
    const n = As();
    if (!n || !n.on) return;
    const q = ShQ();
    q.push({ ev: e, t: Date.now() });
    ShQs(q);
  };
function ShE(w) {
  Es._w = 0;
  try {
    ShQa(Kc(w));
  } catch (e) {
    ErB(e);
  }
  setTimeout(() => Es(!0), 600);
}
async function ShP(b) {
  const d = JSON.stringify(Object.assign({ initData: B.initData }, b));
  let k = !1;
  try {
    k = document.visibilityState === "hidden" && new TextEncoder().encode(d).length < 6e4;
  } catch {}
  const r = await fetch(Ot.replace(/\/$/, "") + "/api/share/put", {
    method: "POST",
    keepalive: k,
    headers: { "content-type": "text/plain;charset=UTF-8" },
    body: d,
  });
  if (!r.ok) throw new Error("api " + r.status);
  return r.json();
}
let ShB = 0;
/* not taken by the server or the bot: again in a minute, ≤5 times in a row, later at the next start */
function ShRt() {
  (Es._w = (Es._w || 0) + 1) < 6 && (clearTimeout(Es._tm), (Es._tm = setTimeout(() => Es(!0), 65e3)));
}
async function Es(t, e) {
  const n = As();
  if (!n || !n.on || !ht || !Ot) return;
  ShQa(e);
  let q = ShQ();
  const v = q[0] && q[0].ev;
  v && (t = !0);
  if (ShB) {
    ShB = 2;
    return;
  }
  const s = Date.now();
  if (!t && !n.rs && n.at && s - n.at < 36e5) return;
  ShB = 1;
  try {
    const i = await zc(),
      l = Js(JSON.stringify(Object.assign({}, i, { at: 0 })));
    if (!t && !n.rs && l === n.hs) return;
    /* 28.12: au = sent by the app itself: an access that was closed on the other phone stays closed (off); dv = this phone, so its late request does not replace a newer snapshot */
    const r = await ShP(Object.assign({ snap: i, au: 1, dv: MbQ()[0] }, v ? { ev: v } : {}));
    if (r && r.off) {
      const n2 = As();
      n2 && n2.tok === n.tok && (kl(null), ShQs([]), A(), Jt === "share" && H(Jo(), "share"));
    } else if (r && r.tok) {
      r.busy || ((Es._ok = Date.now()), clearTimeout(Es._tm));
      const n2 = As();
      n2 && n2.on && (delete n2.rs, kl(Object.assign(n2, r.busy ? { tok: n2.tok || r.tok, rs: 1 } : { tok: r.tok, at: s, hs: l })));
      v || (Es._w = 0);
      if (v && (!("evr" in r) || r.evr)) {
        const j = JSON.stringify(v);
        q = ShQ().filter(x => JSON.stringify(x.ev) !== j);
        ShQs(q);
        Es._w = 0;
        q.length && setTimeout(() => Es(!0), 2500);
      } else if (v) ShRt();
    }
  } catch (e) {
    ErB(e);
    /* 29.12: rs = this snapshot did not reach the server (no network, 503 while its database is away): sent again without waiting for a change or an hour */
    const n2 = As();
    n2 && n2.on && !n2.rs && kl(Object.assign(n2, { rs: 1 }));
    ShRt();
  } finally {
    const b = ShB;
    ShB = 0;
    b === 2 && setTimeout(() => Es(!0), 400);
  }
}
function Kc(t) {
  const e = Qn(t.sets),
    n = ye(t.sets, t.bw || o.bw),
    s = n.t,
    i = n.n,
    l = [],
    r = _o(t)
      .map(p => p.filter(d => e.has(d)))
      .filter(p => p.length > 1),
    c = (p, d) => {
      const u = HU(t, p) ? HU(t, p) === "lb" : o.unit === "lb";
      return at(u ? Math.round((d / 0.45359237) * 2) / 2 : Math.round(d * 100) / 100);
    };
  for (const [p, d] of e) {
    const u = r.find(b => b.includes(p));
    if (u) {
      if (u[0] !== p) continue;
      const SL = SsJ(u, t.rj),
        b = SL.map(M => M.flatMap(_ => (e.get(_) || []).filter(j => !j[3]))),
        v = Math.max(...b.map(M => M.length)),
        x = [];
      for (let M = 0; M < v; M++) x.push(b.map(_ => (_[M] ? (_[M][1] ? c(_[M][0], _[M][1]) + "×" : "") + _[M][2] : "—")).join("+"));
      v && l.push("⛓ " + SL.map(M => M.map(_ => o.ex[_] || "?").join(" → ")).join(" + ") + ": " + x.join(", "));
      continue;
    }
    const h = o.ex[p] || "?",
      m = d.filter(b => !b[3]),
      f = HU(t, p) ? HU(t, p) === "lb" : o.unit === "lb";
    if (ce(h)) {
      m.length && l.push("❤️ " + h + " ✓");
      continue;
    }
    m.length && l.push(h + (f ? " (lb)" : "") + ": " + m.map(b => (b[1] ? c(p, b[1]) + "×" : "") + b[2]).join(", "));
  }
  return { k: "w", i: t.id, b: t.s, t: Y(t.pname, 60), m: st((t.e || t.s) - t.s), s: i, v: Math.round(s), u: a("кг"), e: l.slice(0, 8) };
}
const yh = () => {
  (clearTimeout(Uc), (Uc = setTimeout(() => Es(!1), 2e4)));
};
async function wh() {
  if (!ht || !Ot) return (tt(a("Доступно в Telegram")), null);
  try {
    localStorage.removeItem("tb_shx");
  } catch {}
  const t = Object.assign(As() || {}, { on: 1 });
  try {
    const e = await zc(),
      n = await _t("/api/share/put", { snap: e, dv: MbQ()[0] });
    if (!n || !n.tok) throw 0;
    return (
      delete t.rs,
      clearTimeout(Es._tm),
      (Es._w = 0),
      (t.tok = n.tok),
      (t.at = Date.now()),
      (t.hs = Js(JSON.stringify(Object.assign({}, e, { at: 0 })))),
      kl(t),
      t
    );
  } catch {
    return (tt(a("Не удалось подключиться к серверу. Попробуйте позже.")), null);
  }
}
function vh() {
  if (o.home === "coach") return "";
  const t = As();
  return (
    '<button class="bwrow" data-a="shopen"><span class="bi">' +
    Rt.link +
    "</span><span>" +
    a("Доступ тренера") +
    ": <b>" +
    (t && t.on ? a("открыт") : a("закрыт")) +
    '</b></span><span class="go">' +
    (t && t.on ? a("Настроить") : a("Открыть")) +
    "</span></button>"
  );
}
function Jo() {
  const t = As() || {},
    e = o._shReq;
  return (
    (e ? '<div class="eyebrow">📩 ' + a("Запрос от тренера") + "</div>" : "") +
    '<h3 style="margin:4px 0 6px">' +
    (e && e.c ? y(e.c) + a(" просит доступ к вашему прогрессу и питанию") : a("Доступ тренера к прогрессу и питанию")) +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
    a(
      "Тренер увидит историю тренировок, веса и подходы, вес тела и замеры, ваше меню и сколько вы съели за последние 7 дней. Данные обновляются сами, отправлять отчёты вручную не нужно.",
    ) +
    "</p>" +
    (t.on
      ? '<div class="demo" style="margin:0 0 12px"><span>✅ ' +
        a("Доступ открыт") +
        (t.at ? " · " + a("обновлено ") + R(t.at) + " " + new Date(t.at).toTimeString().slice(0, 5) : "") +
        '</span></div><button class="btn primary wide" data-a="shsend">📤 ' +
        a("Отправить ссылку тренеру ещё раз") +
        '</button><button class="btn wide" style="margin-top:8px" data-a="shnow">🔄 ' +
        a("Обновить сейчас") +
        '</button><button class="btn danger wide" style="margin-top:8px" data-a="shoff">' +
        (o.confirm === "shoff" ? a("Нажмите ещё раз — тренер больше не увидит данные") : a("Закрыть доступ")) +
        "</button>"
      : '<button class="btn primary wide" data-a="shon">🔗 ' +
        a("Открыть доступ и отправить тренеру") +
        '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
        a("Позже") +
        "</button>") +
    '<p class="note">' +
    a("Доступ можно закрыть в любой момент. Ссылку получает только тот, кому вы её отправите.") +
    "</p>"
  );
}
async function xh(t, e) {
  let n = null;
  try {
    n = await Hn(t.slice(1));
  } catch {}
  ((o.seen = [e, ...o.seen].slice(0, 30)),
    nt.set("seen", JSON.stringify(o.seen)),
    (o._shReq = { c: Y(n && n.c, 30), u: ga(n && n.u) }),
    n && CcAdd(n.ci, n.c, n.u),
    (o.home = "me"),
    A(),
    H(Jo(), "share"));
}
const Pe = {},
  Fe = t => (o.cl || []).find(e => I(e.n, t)),
  yn = t => {
    const e = Fe(t);
    return (e && e.sh) || "";
  };
async function Hs(t, e) {
  const n = yn(t);
  if (!n) return null;
  const s = Pe[t.toLowerCase()];
  if (s && !e && Date.now() - s.ts < 12e4) return s.snap;
  try {
    const i = await _t("/api/share/get", { tok: n });
    if (i && i.snap) return ((Pe[t.toLowerCase()] = { snap: i.snap, ts: Date.now(), t0: +i.t0 || 0 }), kh(t, i.snap), i.snap);
    i && i.error && (Pe[t.toLowerCase()] = { snap: null, ts: Date.now(), gone: 1 });
  } catch (i) {
    String(i).includes("404") && (Pe[t.toLowerCase()] = { snap: null, ts: Date.now(), gone: 1 });
  }
  return null;
}
async function Xo(t) {
  if (!(!t || !t.sh || !ht || !Ot))
    try {
      const e = await _t("/api/share/link", { tok: t.sh, n: t.n, off: t.sno ? 1 : 0 });
      e && e.ok && !t.shl && ((t.shl = 1), an());
    } catch (e) {
      /* 23.12: name / «notifications off» did not reach the server: Mh sends them again at the next start (404 = the client closed the access) */
      t.shl && !/ 40[04]$/.test(String(e && e.message)) && ((t.shl = 0), an());
    }
}
/* 23.12: the coach deleted a client without network: the server kept the link and the bot went on writing about her workouts. Tokens wait in tb_shd until the server answers (Mh, every start) */
function ShDq(f) {
  let Q = [];
  try {
    Q = JSON.parse(localStorage.getItem("tb_shd") || "[]");
    Q = f((Array.isArray(Q) ? Q : []).filter(x => typeof x == "string")).slice(-20);
    Q.length ? localStorage.setItem("tb_shd", JSON.stringify(Q)) : localStorage.removeItem("tb_shd");
  } catch {}
  return Array.isArray(Q) ? Q : [];
}
function ShDl(add) {
  if (!ht || !Ot) return;
  const L = ShDq(Q => (add ? [...Q.filter(x => x !== add), add] : Q).filter(x => !(o.cl || []).some(c => c.sh === x)));
  for (const x of L)
    _t("/api/share/link", { tok: x, n: "", del: 1 })
      .then(() => 1)
      .catch(e => / 40[04]$/.test(String(e && e.message)))
      .then(ok => ok && ShDq(Q => Q.filter(z => z !== x)));
}
function Gc(t) {
  let e = 0;
  for (const n of t || []) for (const s of n[1] || []) e += (+s[0] || 0) * (+s[1] || 0);
  return e;
}
function qc(t, e) {
  if (t.d !== e[0]) return !1;
  const n = l =>
      (l || [])
        .filter(r => (r[1] || []).length)
        .map(r => r[0])
        .join("|"),
    s = Gc(t.e),
    i = Gc(e[4]);
  return (
    n(t.e) === n(e[4]) ||
    (s > 0 && Math.abs(s - i) <= Math.max(1, s * 0.01) && (t.e || []).filter(l => (l[1] || []).length).length === e[4].length)
  );
}
/* shared-access report → the coach's plan of that workout (bug 09.12, owner screenshots: the report was matched by DATE — a coach plan trained on another day got no plan («Вне плана» everywhere), and the coach plan of the training day with one shared exercise was attached instead (plan «3 working» under the client's Р·1·П, that plan marked done). K = snapshot h[7]: plan id (cpid) → exactly that plan; 0 → own workout, no plan; 1 / missing (older client app) or the id is gone → not done plan with the same name, nearest date within 14 days; the guess by a shared exercise only for an unnamed workout of the same day */ /* bug 11.12 (coach «Марія» → client «Аня»): a guess by name must never take a plan the client still has to do (snapshot pp = cpids of her pending coach plans) or a plan made after the workout (PcT = creation date from the id «p<base36 time>») */ let WcPP =
  null;
function PcT(r) {
  const m = /^p([0-9a-z]{8})/.exec(String((r && r.id) || "")),
    v = m ? parseInt(m[1], 36) : 0;
  return v > 16e11 && v < Date.now() + 864e5 ? q(new Date(v)) : "";
}
function WcOk(r, t) {
  return !(WcPP && WcPP.has(String(r.id))) && !(PcT(r) && PcT(r) > t.d);
}
function Wc(t, e, K) {
  if (K === 0) return !1;
  const n = r =>
      String(r || "")
        .trim()
        .toLowerCase(),
    N = r => n(r).slice(0, 40),
    P = o.plans.filter(r => I(r.who, e) && (!r.done || r.done === t.id)),
    D = r => Math.round(Math.abs(z(r.date) - z(t.d)) / 864e5);
  let i = typeof K == "string" ? P.find(r => r.id === K) : null;
  if (!i && typeof K == "string" && o.plans.some(r => r.id === K && I(r.who, e))) return !1;
  const PF = P.filter(r => WcOk(r, t));
  !i && N(t.n) && (i = PF.filter(r => N(r.name) === N(t.n) && D(r) <= 14).sort((r, c) => D(r) - D(c) || (r.date < c.date ? -1 : 1))[0]);
  !i && !N(t.n) && (i = PF.find(r => r.date === t.d && (r.items || []).some(c => (t.e || []).some(p => n(p[0]) === n(o.ex[c.x])))));
  if (!i) return !1;
  let l = 0;
  for (const r of t.e || []) {
    const c = i.items.find(p => n(o.ex[p.x]) === n(r[0]));
    c &&
      ((r[2] = SoT(c.s).map(p => (p[2] ? [Math.round(p[0] * 100) / 100, p[1], p[2] === 2 ? 2 : 1] : [Math.round(p[0] * 100) / 100, p[1]]))),
      l++);
  }
  for (const r of i.items) {
    const c = o.ex[r.x];
    c &&
      !(t.e || []).some(p => n(p[0]) === n(c)) &&
      t.e.push([
        c,
        [],
        SoT(r.s).map(p => (p[2] ? [Math.round(p[0] * 100) / 100, p[1], p[2] === 2 ? 2 : 1] : [Math.round(p[0] * 100) / 100, p[1]])),
        "",
      ]);
  }
  return l ? ((t.pid = i.id), !t.n && i.name && (t.n = i.name), (i.done = t.id), jt(), !0) : !1;
}
/* shared-access report: the snapshot (wv) also counts warm-up / lead-in sets per exercise (x[3]); k = planned sets ticked, as in a link report (Qr) */ function KhK(
  t,
  r,
) {
  if (!r) return 0;
  const k = (t.e || []).map(x => {
    if (!Array.isArray(x[2])) return -1;
    const s = r[4].find(y => y[0] === x[0]);
    return Math.min((x[1] || []).length + ((s && +s[3]) || 0), x[2].length);
  });
  if (!k.some(x => x >= 0) || JSON.stringify(k) === JSON.stringify(t.k)) return 0;
  t.k = k;
  return 1;
}
/* a coach plan attached to a report by mistake (see Wc) is taken off again: plan-only rows go, the plan is no longer «done» by this report */ function WcX(
  t,
  h,
) {
  const i = o.plans.find(p => p.id === t.pid);
  i && i.done === t.id && (delete i.done, jt());
  const S = new Set((h && Array.isArray(h[4]) ? h[4] : []).map(x => x[0]));
  t.e = (t.e || []).filter(x => S.has(x[0]) || (x[1] || []).length);
  t.e.forEach(x => {
    x[2] = null;
  });
  h && (t.n = String(h[2] || "").slice(0, 60));
  delete t.pid;
  delete t.k;
  delete t.a;
  return 1;
}
function WcS(t, e, h) {
  const K = h ? h[7] : void 0;
  if (!t.pid) return Wc(t, e, K);
  const N = r =>
      String(r || "")
        .trim()
        .toLowerCase()
        .slice(0, 40),
    i = o.plans.find(p => p.id === t.pid);
  if (!(
    (i && !(typeof K == "string" && K === i.id) && !WcOk(i, t)) ||
    K === 0 ||
    (typeof K == "string" && K !== t.pid) ||
    (K === void 0 && i && N(i.name) && N(t.n) && N(i.name) !== N(t.n))
  ))
    return WcT(t);
  WcX(t, h);
  Wc(t, e, K);
  return 1;
}
function WcT(t) {
  const i = t.pid && o.plans.find(p => p.id === t.pid);
  if (!i) return 0;
  const n = r =>
    String(r || "")
      .trim()
      .toLowerCase();
  let l = 0;
  for (const r of t.e || []) {
    const c = Array.isArray(r[2]) && i.items.find(p => n(o.ex[p.x]) === n(r[0]));
    if (!c || c.s.length !== r[2].length) continue;
    const S = SoT(c.s);
    r[2].forEach((p, j) => {
      const d = S[j],
        v = d[2] === 2 ? 2 : d[2] ? 1 : 0;
      (p[2] || 0) !== v && +p[0] === Math.round(d[0] * 100) / 100 && +p[1] == +d[1] && (v ? (p[2] = v) : (p.length = 2), l++);
    });
  }
  return l;
}
function Ml() {
  const t = o.reps.filter(n => !n.sk);
  let e = 0;
  return (
    (o.reps = o.reps.filter(n =>
      n.sk && t.find(i => qc(i, [n.d, 0, "", 0, n.e]) && I(Qt(i), Qt(n))) ? (nt.del("r_" + n.id), e++, !1) : !0,
    )),
    e && Gs(),
    e
  );
}
function PMc(t, e) {
  let n = 0,
    lm = null;
  const L = (e && Array.isArray(e.pm) ? e.pm : []).slice(0, 40);
  for (const r of L) {
    if (!Array.isArray(r) || typeof r[0] != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r[2] || "") || r[4]) continue;
    const c = o.plans.filter(p => I(p.who, t) && (p.sid === r[0] || p.wsid === r[0]) && !p.done && !JCpm(p)),
      p =
        c.length === 1
          ? c[0]
          : c.find(
              u =>
                String(u.name || "")
                  .trim()
                  .toLowerCase() ===
                String(r[1] || "")
                  .trim()
                  .toLowerCase(),
            );
    if (!p || p.date === r[2] || +r[3] <= (p.cmv || 0) || +r[3] <= Math.max(p.chg || 0, p.auto || 0)) continue;
    const lk = JPl(p) && p.pg.v,
      sy = lk && p.pg.h === JPh(p);
    ((p.cmf = p.date), (p.date = r[2]), (p.cmv = +r[3]), (p.cmfa = 0), n++, (lm = p));
    /* her date is not an edit of the coach: nothing goes to the journal */ lk && ((p.pg.d = p.date), sy && (p.pg.h = JPh(p)));
  }
  return (
    n &&
      (o.plans.sort((p, u) => (p.date < u.date ? -1 : 1)),
      jt(),
      tt(a("{c} перенёс тренировку").replace("{c}", t) + (n > 1 ? " ×" + n : " «" + (lm.name || a("Тренировка")) + "» → " + E(lm.date)))),
    n
  );
}
function MSy(t, m) {
  const L = M0(m);
  if (!L) return 0;
  if (!rt) {
    Gn()
      .then(() => {
        MSy(t, m) && w("#sheet").hidden && A();
      })
      .catch(ErB);
    return 0;
  }
  const KP = CRkp(t),
    K = Object.keys(rt).find(x => I(x, t)) || t,
    R0 = (rt[K] = Array.isArray(rt[K]) ? rt[K] : []);
  let c = 0;
  for (const r of L) {
    const x = R0.find(z => z[0] === r[0]);
    if (x) {
      for (let p = 1; p < r.length; p++) r[p] > 0 && x[p] !== r[p] && ((x[p] = r[p]), (c = 1));
    } else (R0.push(r), (c = 1));
  }
  return (c && (R0.sort((p, d) => (p[0] < d[0] ? -1 : 1)), js(), KP()), c);
}
function kh(t, e) {
  if (!Se() || !e) return 0;
  WcPP = Array.isArray(e.pp) ? new Set(e.pp.slice(0, 80).map(String)) : null;
  try {
    return kh0(t, e);
  } finally {
    WcPP = null;
  }
}
function kh0(t, e) {
  try {
    e.un && !Ve(t) && (Lo(t, e.un), Ve(t) && ((Gr = 0), eu()));
  } catch (e) {
    ErB(e);
  }
  const MV = PMc(t, e) + MSy(t, e.m);
  if (!Array.isArray(e.h)) return (MV && (w("#sheet").hidden ? A() : Jt === "clcard" && (w("#sheetBody").innerHTML = sn(t))), MV);
  const n = q(dt(new Date(), -14)),
    s = q(dt(new Date(), -1)),
    i = r => (r || []).map(c => c[0]).join("|");
  let l = 0;
  for (const r of e.h) {
    if (!r || typeof r[0] != "string" || r[0] < n || !Array.isArray(r[4]) || !r[4].length) continue;
    const c = "sh:" + r[0] + "|" + r[2] + "|" + r[1],
      p = r[4].map(u => u[0]).join("|");
    if (o.reps.some(u => u.sk === c) || o.reps.some(u => !u.sk && u.d === r[0] && I(Qt(u), t) && (i(u.e) === p || qc(u, r)))) continue;
    const d = {
      id: "r" + Date.now().toString(36) + (l || ""),
      at: Date.now(),
      sn: r[0] >= s ? 0 : 1,
      sk: c,
      d: r[0],
      c: t,
      cw: t,
      n: r[2] || "",
      m: +r[1] || 0,
      bw: +r[3] || 0,
      e: r[4].map(([u, h]) => [u, (h || []).map(([m, f]) => [+m || 0, +f || 0]), null, ""]),
    };
    (Wc(d, t, r[7]), o.reps.unshift(d), An(d), l++);
  }
  const SK = {};
  for (const r of e.h) r && Array.isArray(r[4]) && (SK["sh:" + r[0] + "|" + r[2] + "|" + r[1]] = r);
  for (const r of o.reps) r.sk && I(Qt(r), t) && WcS(r, t, SK[r.sk]) | KhK(r, e.wv && SK[r.sk]) | KhA(r, SK[r.sk]) && (An(r), l++);
  return (Ml() && l++, (l += MV), l && (w("#sheet").hidden ? A() : MV && Jt === "clcard" && (w("#sheetBody").innerHTML = sn(t))), l);
}
function Vc() {
  try {
    Ml() && A();
  } catch (e) {
    ErB(e);
  }
  if (!(!Se() || !Ot || !ht)) for (const t of o.cl || []) t.sh && Hs(t.n).catch(ErB);
}
function Mh() {
  if (Se()) for (const t of o.cl || []) t.sh && !t.shl && Xo(t);
  ShDl();
}
const me = t => {
  const e = t && Pe[t.toLowerCase()];
  return (e && e.snap) || null;
};
async function Sh(t, e) {
  const n = t.slice(1);
  if (!/^[A-Za-z0-9]{8,24}$/.test(n)) return;
  let s = null;
  try {
    const i = await _t("/api/share/get", { tok: n });
    s = i && i.snap;
  } catch {}
  if (!s) {
    H(
      "<h3>" +
        a("Не удалось открыть доступ") +
        '</h3><p class="muted">' +
        a("Клиент закрыл доступ или ссылка устарела. Попросите отправить её ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Закрыть") +
        "</button>",
      "err",
    );
    return;
  }
  if (s.un && ha() && String(s.un).toLowerCase() === ha().toLowerCase()) {
    H(
      "<h3>" +
        a("Это ваша ссылка") +
        '</h3><p class="muted">' +
        a("По ней тренер видит ваш прогресс. Отправьте её своему тренеру — себя клиентом добавить нельзя.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Закрыть") +
        "</button>",
      "err",
    );
    return;
  }
  ((o.seen = [e, ...o.seen].slice(0, 30)),
    nt.set("seen", JSON.stringify(o.seen)),
    (o._shIn = { tok: n, snap: s }),
    (o.home = "coach"),
    A(),
    H(Ah(), "shin"));
}
function Ah() {
  const t = o._shIn,
    e = je(),
    n = CiFn(t.snap.ci) || (t.snap.un ? e.find(i => Ve(i) && Ve(i).toLowerCase() === String(t.snap.un).toLowerCase()) : null),
    s = n || e.find(i => i.toLowerCase() === String(t.snap.n || "").toLowerCase()) || t.snap.n || "";
  return (
    '<div class="eyebrow">🔗 ' +
    a("Доступ к прогрессу") +
    '</div><h3 style="margin:4px 0 6px">' +
    a("Доступ открыт: ") +
    (t.snap.n ? y(t.snap.n) : a("Клиент")) +
    (t.snap.un ? ' <span class="muted" style="font-weight:500">@' + y(t.snap.un) + "</span>" : "") +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
    a("Тренировок в истории: ") +
    t.snap.h.length +
    ". " +
    a("История, вес тела, замеры и питание клиента будут обновляться сами.") +
    "</p>" +
    (n
      ? '<div class="demo" style="margin:0 0 10px"><span>✅ ' +
        a("Это ваш клиент ") +
        "<b>" +
        y(n) +
        "</b>" +
        a(" — доступ добавится к нему.") +
        "</span></div>"
      : e.length
        ? '<p class="muted" style="font-size:13px;margin:0 0 8px">' +
          a("Если это уже ваш клиент, выберите его имя ниже — иначе появится второй клиент.") +
          "</p>"
        : "") +
    '<label class="flabel" for="shn">' +
    a("Имя клиента") +
    '</label><input class="field" id="shn" maxlength="30" value="' +
    y(s) +
    '" style="font:600 16px var(--body)">' +
    (e.length
      ? '<div class="addpills" style="margin-top:8px">' +
        e.map(i => '<button data-a="shpick" data-x="' + y(i) + '">' + Ma + y(i) + "</button>").join("") +
        "</div>"
      : "") +
    '<div class="err" id="sherr"></div><button class="btn primary wide" style="margin-top:12px" data-a="shsave">' +
    a("Сохранить") +
    "</button>"
  );
}
function Sl(t) {
  const e = Math.round((Date.now() - t) / 6e4);
  return e < 2 ? a("только что") : e < 60 ? e + " " + a("мин назад") : e < 1440 ? Math.round(e / 60) + " " + a("ч назад") : R(t);
}
const Yc = t => t.reduce((e, [n, s]) => e + s.reduce((i, [l, r]) => i + nn(n, l, 0, !0) * r, 0), 0);
function Al(t) {
  const e = me(t);
  if (!yn(t)) return Jc(t);
  if (!e)
    return (
      "<h3>" +
      a("История") +
      " · " +
      y(t) +
      '</h3><p class="muted">' +
      (Pe[t.toLowerCase()] && Pe[t.toLowerCase()].gone ? a("Клиент закрыл доступ. Попросите открыть его снова.") : a("Загружаем…")) +
      "</p>" +
      (Pe[t.toLowerCase()] && Pe[t.toLowerCase()].gone
        ? '<button class="btn primary wide" data-a="shask" data-x="' + y(t) + '">📩 ' + a("Попросить доступ") + "</button>"
        : "")
    );
  const s = Date.now() - 28 * 864e5,
    i = e.h.filter(h => z(h[0]).getTime() >= s),
    l = e.h.filter(h => z(h[0]).getTime() >= Date.now() - 7 * 864e5),
    r = e.bw || [],
    c = r[r.length - 1],
    p = r.find(h => z(h[0]).getTime() >= s) || r[0],
    d = (h, m) => '<div class="tile"><span class="num">' + h + "</span><small>" + m + "</small></div>";
  let u =
    '<i id="clcardmark" data-n="' +
    y(t) +
    '" data-list="hi" hidden></i><button class="link" data-a="clcard" data-x="' +
    y(t) +
    '" style="margin-bottom:6px">‹ ' +
    y(t) +
    '</button><h3 style="margin:0 0 10px">' +
    a("История") +
    " · " +
    y(t) +
    '</h3><div class="wkbox">' +
    Hr(t) +
    '</div><h2 style="margin-top:16px">' +
    a("Все тренировки") +
    "</h2>";
  return e.h.length
    ? ((u +=
        '<div class="stack" style="gap:8px">' +
        e.h
          .map((h, m) => {
            const f = z(h[0]);
            return (
              '<details class="shw"><summary><span class="dd"><b>' +
              f.getDate() +
              "</b><small>" +
              ie[f.getMonth()] +
              '</small></span><span style="min-width:0;flex:1"><b>' +
              (h[2]
                ? y(h[2])
                : h[4]
                    .map(b => y(b[0]))
                    .slice(0, 2)
                    .join(", ")) +
              "</b><small>" +
              le[(f.getDay() + 6) % 7] +
              " · " +
              h[1] +
              " " +
              a("мин") +
              " · " +
              h[4].reduce((b, v) => b + v[1].length, 0) +
              " " +
              a("подх.") +
              '</small></span><span class="num">' +
              oe(Math.round(Yc(h[4]))) +
              "<small> " +
              Z() +
              '</small></span></summary><div class="shx">' +
              (() => {
                const b = Vi(h[5], h[4].length) || [],
                  v = (x, M) => (x ? (M ? at(Math.round((x / 0.45359237) * 2) / 2) : oe(x)) + "×" : "");
                return h[4]
                  .map(([x, M, _, , W], j) => {
                    const N = b.find(U => U.includes(j));
                    if (N) {
                      if (N[0] !== j) return "";
                      const RJ = Array.isArray(h[6])
                          ? Object.fromEntries(h[6].filter(D => Array.isArray(D)).map(D => [+D[0], +D[1]]))
                          : null,
                        U = SsJ(N, RJ).map(D => [
                          D.map(S => h[4][S][0]).join(" → "),
                          D.flatMap(S => h[4][S][1].map(L => [L[0], L[1], h[4][S][2]])),
                        ]);
                      return (
                        '<div class="ssh"><b><span class="sst" style="margin:0 6px 0 0"><i class="chn">⛓</i></span>' +
                        U.map(D => y(D[0])).join(' <span class="ssplus">+</span> ') +
                        "</b>" +
                        Ri(
                          U.map(D => D[1]),
                          D => '<span class="chip">' + v(D[0], D[2]) + D[1] + "</span>",
                        ) +
                        "</div>"
                      );
                    }
                    return (
                      "<div><b>" +
                      y(x) +
                      (_ ? ' <small class="muted">lb</small>' : "") +
                      "</b><span>" +
                      (Array.isArray(W) && W.length
                        ? W.map(([U, D, T]) => (T ? (T === 2 ? a("П") : a("Р")) + " " : "") + v(U, _) + D)
                        : M.map(([U, D]) => v(U, _) + D)
                      ).join(" · ") +
                      "</span></div>"
                    );
                  })
                  .join("");
              })() +
              '</div><div class="btnrow" style="margin-top:10px"><button class="btn" data-a="clhrep" data-x="f|' +
              y(t) +
              "|" +
              m +
              '">✏️ ' +
              a("Изменить план") +
              '</button><button class="btn" data-a="clhrep" data-x="o|' +
              y(t) +
              "|" +
              m +
              '">📋 ' +
              a("Как отчёт") +
              "</button></div></details>"
            );
          })
          .join("") +
        "</div>"),
      u)
    : u + '<p class="muted">' + a("Завершённых тренировок пока нет.") + "</p>";
}
function El(t) {
  const e = me(t);
  if (!yn(t)) return Jc(t);
  if (!e) return "<h3>" + a("Питание") + " · " + y(t) + '</h3><p class="muted">' + a("Загружаем…") + "</p>";
  const s = e.f || {},
    i = s.t,
    l = s.e || {},
    r = [...Array(7)].map((p, d) => q(dt(Date.now(), -d)));
  let c =
    "<h3>" +
    a("Питание") +
    " · " +
    y(t) +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:13px">🔗 ' +
    a("обновлено ") +
    Sl(e.at) +
    "</p>";
  if (
    ((c +=
      '<div class="pct" style="gap:6px"><b>🎯 ' +
      a("Цель на день") +
      '</b><span class="muted" style="font-size:14px">' +
      (i && i.k
        ? et(i.k) + " " + a("ккал") + " · " + a("Б") + " " + et(i.p) + " · " + a("Ж") + " " + et(i.f) + " · " + a("У") + " " + et(i.c)
        : a("Клиент ещё не задал цель.")) +
      "</span></div>"),
    (c +=
      '<span class="glbl" style="margin-top:14px;display:block">' +
      a("Съедено за 7 дней") +
      '</span><div class="stack" style="gap:6px;margin-top:6px">' +
      r
        .map(p => {
          const d = l[p],
            u = z(p),
            h = d && i && i.k ? Math.min(130, Math.round((100 * d[0]) / i.k)) : 0;
          return (
            '<div class="shday"><span class="dd"><b>' +
            u.getDate() +
            "</b><small>" +
            le[(u.getDay() + 6) % 7] +
            '</small></span><div style="flex:1;min-width:0"><div class="shbar"><i style="width:' +
            Math.min(100, h) +
            "%;" +
            (h > 110 ? "background:#E5484D" : h >= 85 ? "background:var(--good)" : "") +
            '"></i></div><small class="muted">' +
            (d
              ? et(d[0]) +
                (i && i.k ? " / " + et(i.k) : "") +
                " " +
                a("ккал") +
                " · " +
                a("Б") +
                " " +
                et(d[1]) +
                " · " +
                a("Ж") +
                " " +
                et(d[2]) +
                " · " +
                a("У") +
                " " +
                et(d[3])
              : a("нет данных")) +
            "</small></div></div>"
          );
        })
        .join("") +
      '</div><p class="note">' +
      a("Считается по меню клиента на день с его правками.") +
      "</p>"),
    s.d)
  ) {
    const p = o._cfd != null ? o._cfd : s.wd || 0,
      d = s.d[p] || [];
    c +=
      '<span class="glbl" style="margin-top:14px;display:block">' +
      a("Меню клиента") +
      '</span><div class="seg" style="grid-template-columns:repeat(7,1fr);margin-top:6px">' +
      le
        .map(
          (u, h) =>
            '<button data-a="cfday" data-x="' + h + '" data-n="' + y(t) + '" aria-pressed="' + (h === p) + '"><b>' + u + "</b></button>",
        )
        .join("") +
      "</div>" +
      (d.length
        ? '<div class="stack" style="gap:8px;margin-top:10px">' +
          d
            .map(
              ([u, h, m]) =>
                '<div class="pct" style="gap:4px"><div style="display:flex;justify-content:space-between;gap:8px"><b>' +
                y(u) +
                '</b><span class="num">' +
                et(h) +
                " <small>" +
                a("ккал") +
                "</small></span></div>" +
                (m.length
                  ? m
                      .map(
                        ([f, b, v]) =>
                          '<div class="muted" style="font-size:13.5px;display:flex;justify-content:space-between;gap:8px"><span style="min-width:0">' +
                          y(f) +
                          " · " +
                          pt(b) +
                          " " +
                          a("г") +
                          "</span><span>" +
                          et(v) +
                          ' <small class="kcu">' +
                          a("ккал") +
                          "</small></span></div>",
                      )
                      .join("")
                  : '<span class="muted" style="font-size:13px">' + a("пусто") + "</span>") +
                "</div>",
            )
            .join("") +
          "</div>"
        : '<p class="muted" style="margin-top:10px">' + a("На этот день меню пустое.") + "</p>");
  }
  return c;
}
function Jc(t) {
  return (
    "<h3>🔗 " +
    a("Доступ к данным клиента") +
    '</h3><p class="muted" style="margin:6px 0 14px">' +
    a("Доступ ещё не открыт: ") +
    y(t) +
    ". " +
    a(
      "Отправьте запрос: клиент откроет ссылку и одним нажатием разрешит доступ. После этого вы будете видеть историю тренировок клиента, вес тела, замеры и питание — данные обновляются сами.",
    ) +
    '</p><button class="btn primary wide" data-a="shask" data-x="' +
    y(t) +
    '">📩 ' +
    a("Попросить доступ") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Закрыть") +
    "</button>"
  );
}
function Xc() {
  return (
    (Wa().first_name || a("Клиент")) + a(": открываю тебе доступ к моему прогрессу и питанию в Million. Нажми на ссылку, чтобы сохранить.")
  );
}
const Eh = {
  shopen() {
    ((o._shReq = null), (o.confirm = null), H(Jo(), "share"));
  },
  async shon() {
    const t = await wh();
    if (!t) return;
    k("ok");
    const e = Ye("h" + t.tok);
    (W(), A(), $e(e, Xc()));
  },
  shsend() {
    const t = As();
    !t || !t.tok || $e(Ye("h" + t.tok), Xc());
  },
  async shnow() {
    /* 28.12: «Обновлено» was said after a refused request too */
    const t0 = Date.now();
    await Es(!0);
    /* another request was on its way: its repeat starts 0.4 s after it */
    for (let i = 0, z = 0; i < 40 && z < 3 && !((Es._ok || 0) >= t0); i++)
      (await new Promise(f => setTimeout(f, 250)), (z = ShB ? 0 : z + 1));
    const ok = (Es._ok || 0) >= t0,
      off = !As(); /* closed on the other phone (28.12) */
    (k(ok ? "ok" : "warn"),
      tt(a(off ? "Доступ закрыт" : ok ? "Обновлено" : "Не удалось. Проверьте связь.")),
      Jt === "share" && H(Jo(), "share"));
  },
  async shoff() {
    if (o.confirm !== "shoff") {
      ((o.confirm = "shoff"), H(Jo(), "share"));
      return;
    }
    o.confirm = null;
    /* 23.12: a failed request was silent, the app said «Доступ закрыт» and the coach still saw the progress; now access stays open and the person knows */ try {
      await _t("/api/share/stop", {});
    } catch {
      (k("warn"), tt(a("Не удалось. Проверьте связь.")), Jt === "share" && H(Jo(), "share"));
      return;
    }
    kl(null);
    /* 29.12: a workout still in the queue is not told to the coach who gets a new access later */ ShQs([]);
    clearTimeout(Es._tm);
    try {
      localStorage.setItem("tb_shx", "1");
    } catch {}
    (k("ok"), W(), A(), tt(a("Доступ закрыт")));
  },
  shnot(t) {
    const e = Fe(t);
    e && ((e.sno = e.sno ? 0 : 1), an(), Xo(e), k("light"), H(sn(t), Jt));
  },
  clmerge(t) {
    const e = $i(t),
      n = e.concat(je().filter(s => !I(s, t) && !e.includes(s)));
    ((o._mg = t),
      H(
        "<h3>🔗 " +
          a("Объединить клиента") +
          '</h3><p class="muted" style="margin:6px 0 12px">' +
          a("Выберите, с кем объединить ") +
          "<b>" +
          y(t) +
          "</b>. " +
          a("Все планы, отчёты, замеры, меню и доступ перейдут к выбранному клиенту, а ") +
          "<b>" +
          y(t) +
          "</b>" +
          a(" исчезнет из списка.") +
          '</p><div class="cllist">' +
          n
            .map(
              s =>
                '<button class="clrow" data-a="clmergego" data-x="' +
                y(s) +
                '"><span class="clav">' +
                y(us(s)) +
                hs(Ve(s)) +
                '</span><span class="clt"><b>' +
                y(s) +
                '</b></span><span class="go">›</span></button>',
            )
            .join("") +
          '</div><button class="btn wide" style="margin-top:12px" data-a="clcard" data-x="' +
          y(t) +
          '">' +
          a("Отмена") +
          "</button>",
        "clmerge",
      ));
  },
  async clmergego(t) {
    const e = o._mg;
    if (!e || I(e, t)) return;
    (await Gn(), (o.cl = o.cl || []));
    const n = o.cl.find(l => I(l.n, e));
    let s = o.cl.find(l => I(l.n, t));
    if ((s || ((s = { n: t, at: Date.now() }), o.cl.push(s)), n)) {
      for (const l of ["sh", "shl", "sno", "un", "u"]) n[l] != null && s[l] == null && (s[l] = n[l]);
      ZapMg(s, n);
      /* his number and former ones go to the card that stays: data under them finds it, the removed card does not come back (restore-cards.js) */
      const X = [...new Set([...(s.cx || []), ...(n.cx || []), n.id])].filter(i => CiV0(i) && i !== s.id);
      X.length && (s.cx = X.slice(-5));
      CRdel(X);
      (n.c && !s.c && (s.c = n.c), n.sh && s.sh !== n.sh && ((s.sh = n.sh), (s.shl = 0)), (o.cl = o.cl.filter(l => l !== n)));
    }
    if (
      (an(),
      o.plans.forEach(l => {
        I(l.who, e) && (l.who = t);
      }),
      jt(),
      o.reps
        .filter(l => I(Qt(l), e))
        .forEach(l => {
          ((l.cw = t), An(l));
        }),
      rt)
    ) {
      const l = Object.keys(rt).find(r => I(r, e));
      if (l) {
        const r = Object.keys(rt).find(p => I(p, t)) || t,
          c = new Map((rt[r] || []).map(p => [p[0], p]));
        for (const p of rt[l]) c.has(p[0]) || c.set(p[0], p);
        ((rt[r] = [...c.values()].sort((p, d) => (p[0] < d[0] ? -1 : 1)).slice(-30)), delete rt[l], js());
      }
    }
    ((o.mp && o.mp.list) || [])
      .filter(l => I(l.who, e))
      .forEach(l => {
        ((l.who = t), eo(l));
      });
    const i = Pe[e.toLowerCase()];
    (i && ((Pe[t.toLowerCase()] = i), delete Pe[e.toLowerCase()]),
      CiMg(e, s, n),
      s.sh && Xo(s),
      I(o.pwho, e) && (o.pwho = t),
      (o._mg = null),
      k("ok"),
      A(),
      H(sn(t), "clcard"),
      tt(a("Объединено: ") + e + " → " + t));
  },
  shpick(t) {
    const e = w("#shn");
    (e && (e.value = t), Ps());
  },
  shsave() {
    const t = o._shIn;
    if (!t) return;
    const e = Y((w("#shn") || {}).value, 30);
    if (!e) {
      w("#sherr").textContent = a("Укажите имя клиента.");
      return;
    }
    o.cl = o.cl || [];
    let n = Fe(e);
    (n || ((n = { n: e }), o.cl.push(n)),
      (n.sh = t.tok),
      t.snap.un && !n.u && (n.u = t.snap.un),
      an(),
      CiAx(e, t.snap.ci),
      (Pe[e.toLowerCase()] = { snap: t.snap, ts: Date.now() }),
      Xo(n),
      (o._shIn = null),
      k("ok"),
      W(),
      A(),
      tt(a("Доступ сохранён: ") + e));
  },
  async shask(t) {
    if (!Be(t)) return $t("coach", a("Работа с клиентами доступна в тарифе «Коуч»."), () => {});
    const e = "a" + (await Zn({ v: 1, n: t, c: we(), u: ha(), ci: CiOf(t) || void 0 })),
      n = Ye(e);
    $e(
      n,
      (we() || a("Тренер")) +
        a(
          ": открой, пожалуйста, мне доступ к твоему прогрессу и питанию в Million — так я буду видеть тренировки и меню без отчётов. Нажми на ссылку.",
        ),
    );
  },
  clhrep(t) {
    const [e, n, s] = t.split("|"),
      i = me(n),
      l = i && i.h[+s];
    if (!l) return;
    const r = "sh:" + l[0] + "|" + l[2] + "|" + l[1];
    let c = o.reps.find(p => p.sk === r && I(Qt(p), n));
    if (!c) {
      if (!Be(n)) return $t("coach", a("Сохранять отчёты клиентов можно в тарифе «Коуч»."), () => {});
      ((c = {
        id: "r" + Date.now().toString(36),
        at: Date.now(),
        sn: 1,
        sk: r,
        d: l[0],
        c: n,
        n: l[2] || "",
        m: +l[1] || 0,
        bw: +l[3] || 0,
        e: l[4].map(([p, d]) => [p, d.map(([u, h]) => [+u || 0, +h || 0]), null, ""]),
      }),
        o.reps.unshift(c),
        An(c));
    }
    KhA(c, l) && An(c);
    if (e === "f") return G.rnext("f:" + c.id);
    G.ropen(c.id);
  },
  async clhist(t) {
    (H(Al(t), "clhist"), yn(t) && (await Hs(t, !0), Jt === "clhist" && H(Al(t), "clhist")));
  },
  async clfood(t) {
    ((o._cfd = null), H(El(t), "clfood"), yn(t) && (await Hs(t, !0), Jt === "clfood" && H(El(t), "clfood")));
  },
  cfday(t, e) {
    o._cfd = +t;
    const n = e && e.dataset ? e.dataset.n : "",
      s = w(".panel").scrollTop;
    ((w("#sheetBody").innerHTML = El(n)), (w(".panel").scrollTop = s));
  },
};
function Qc(t, e, n) {
  return (
    (t = t === "dry" ? "loss" : t === "recomp" ? "keep" : t),
    t === "loss"
      ? e > 0.1
        ? ["bad", a("вес растёт — проверьте калории и меню дня")]
        : -e > 1 && !n
          ? ["bad", a("быстрее безопасного: риск потерять мышцы — добавьте 100–200 ккал")]
          : -e > 1
            ? ["ok", a("первые недели: быстрый темп за счёт воды — это нормально")]
            : -e >= 0.45
              ? ["ok", a("безопасный темп ✅")]
              : ["warn", a("медленнее нормы — можно убрать 100–200 ккал или добавить шагов")]
      : t === "mass"
        ? e < -0.1
          ? ["bad", a("вес снижается — добавьте калорий")]
          : e > 1
            ? ["bad", a("слишком быстро: излишек уходит в жир — уберите 150–250 ккал")]
            : e > 0.55
              ? ["warn", a("быстрее нормы — часть набора уйдёт в жир; новичкам в первые месяцы допустимо")]
              : e >= 0.2
                ? ["ok", a("здоровый темп набора ✅")]
                : ["warn", a("медленнее нормы — добавьте 100–200 ккал и повышайте рабочие веса")]
        : t === "keep"
          ? Math.abs(e) <= 0.3
            ? ["ok", a("вес стабилен ✅")]
            : ["warn", a("вес уходит от поддержания — скорректируйте калории")]
          : ["", ""]
  );
}
