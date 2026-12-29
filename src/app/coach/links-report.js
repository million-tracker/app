const Te = (t, e, n) => Math.min(n, Math.max(e, +t || 0)),
  Wi = t => {
    t.id || (t.id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
    const w = Wi0(t),
      h = Js(JSON.stringify([w.d, w.n, w.i, w.lb || []]));
    /* 16.12 (review 4a): rv = coach revision of this workout, grows on any change of date, name, sets or comments (not below previous+1, seconds since 11.2023 so a lost save never repeats a number); the client applies a coach version only when rv grows */ t.rvh !==
      h && ((t.rv = Math.max((+t.rv || 0) + 1, Math.floor((Date.now() - 17e11) / 1e3))), (t.rvh = h));
    w.rv = t.rv;
    {
      const ci = CiPf(t);
      ci && (w.ci = ci);
    }
    JPl(t) && (w.pg = t.pg.i + "." + t.pg.k);
    /* the numbers of the exercises (plan-base.js), only for the server; the client's app does not read them */ const k = MbKs(t);
    k && (w.k = k);
    return w;
  },
  Wi0 = t => ({
    v: 1,
    c: we(),
    id: t.id,
    d: t.date,
    n: t.name || "",
    lb: (() => {
      const e = [];
      return (
        t.items.forEach((n, s) => {
          (IuP(n) || o.unit || "kg") === "lb" && e.push(s);
        }),
        e.length ? e : void 0
      );
    })(),
    i: t.items.map(e => {
      const n = (IuP(e) || o.unit || "kg") === "lb" ? 1e3 : 100,
        s = [
          o.ex[e.x] || "?",
          e.s.map(i => {
            const l = Math.round(i[0] * n) / n;
            return i[4] > 0
              ? [l, i[1], i[2] === 2 ? 2 : i[2] ? 1 : 0, i[3] || "", i[4]]
              : i[3]
                ? [l, i[1], i[2] === 2 ? 2 : i[2] ? 1 : 0, i[3]]
                : i[2]
                  ? [l, i[1], i[2] === 2 ? 2 : 1]
                  : [l, i[1]];
          }),
        ];
      return ((e.c || e.ss) && s.push(e.c || ""), e.ss && s.push(1), s);
    }),
  }),
  Xr = t => Zn(Wi(t));
async function Xs(t) {
  try {
    return Ro(await Hn(t));
  } catch {
    return null;
  }
}
function Ro(t) {
  try {
    return !t || !/^\d{4}-\d{2}-\d{2}$/.test(t.d) || !Array.isArray(t.i) || !t.i.length
      ? null
      : {
          c: String(t.c || "").slice(0, 40),
          id: String(t.id || "").slice(0, 24),
          ci: CiV0(t.ci) ? t.ci : void 0,
          rv: Number.isInteger(+t.rv) && +t.rv > 0 ? Math.min(+t.rv, 4e9) : void 0,
          pg: typeof t.pg == "string" && /^[A-Za-z0-9]{12}\.[A-Za-z0-9]{4,24}$/.test(t.pg) ? t.pg : void 0,
          d: t.d,
          n: String(t.n || "").slice(0, 60),
          lb: Array.isArray(t.lb) ? t.lb.filter(e => Number.isInteger(e) && e >= 0 && e < 20) : [],
          i: t.i
            .slice(0, 20)
            .map(e => [
              String(e[0] || "?").slice(0, 80),
              Array.isArray(e[1])
                ? e[1].slice(0, 12).map(n => {
                    const s = [Te(n[0], 0, 1e3), Math.round(Te(n[1], 1, 100))];
                    return (
                      n[2] && (s[2] = n[2] === 2 ? 2 : 1),
                      typeof n[3] == "string" && n[3].trim() && ((s[2] = s[2] || 0), (s[3] = Y(n[3], 120))),
                      +n[4] > 0 && ((s[2] = s[2] || 0), (s[3] = s[3] || ""), (s[4] = Math.round(Te(n[4], 1, 100)))),
                      s
                    );
                  })
                : Array.from({ length: Math.round(Te(e[1], 1, 12)) }, () => [Te(e[3], 0, 1e3), Math.round(Te(e[2], 1, 100))]),
              Array.isArray(e[1]) && typeof e[2] == "string" ? Y(e[2], 300) : "",
              e[3] === 1 ? 1 : 0,
            ])
            .filter(e => e[1].length),
        };
  } catch {
    return null;
  }
}
function Qr(t) {
  const e = Qn(t.sets),
    n = Wt(t.sets),
    s = [...e.keys()];
  if (t.plan) for (const c of t.plan) e.has(c.x) || s.push(c.x);
  const i = s.map(c => {
      const p = t.plan ? t.plan.find(h => h.x === c) : null,
        d = [
          o.ex[c] || "?",
          (e.get(c) || [])
            .filter(h => !h[3])
            .map(h => {
              const m = n.get(h),
                f = [Math.round(h[1] * 100) / 100, h[2]];
              return ((m != null || h[5]) && (f[2] = m != null ? Math.round(m) : -1), h[5] && (f[3] = h[5]), f);
            }),
          p ? p.s.map(h => (h[2] ? [Math.round(h[0] * 100) / 100, h[1], h[2] === 2 ? 2 : 1] : [Math.round(h[0] * 100) / 100, h[1]])) : 0,
        ],
        u = t.notes && t.notes[c];
      return (u && d.push(u), d);
    }),
    l = { t: "r", v: 1, c: we(), un: ha(), pid: t.cpid || "", n: t.pname || "", d: q(t.s), m: st((t.e || t.s) - t.s), e: i };
  {
    const P = t.cci ? null : o.plans.find(x => !x.who && x.cci && ((t.pid && x.id === t.pid) || (t.cpid && x.cpid === t.cpid))),
      ci = CcE(t.cci || (P && P.cci));
    ci && (l.ci = ci);
  }
  {
    const A = s.map(c => {
      const b = e.get(c) || [];
      return b.some(h => h[3]) ? b.map(h => [Math.round(h[1] * 100) / 100, h[2], h[3] === 2 ? 2 : h[3] ? 1 : 0]) : 0;
    });
    A.some(x => x) && (l.a = A);
  }
  t.plan &&
    (l.k = s.map(c => {
      const p = t.plan.find(h => h.x === c);
      return p ? Math.min((e.get(c) || []).length, p.s.length) : -1;
    }));
  {
    const P0 = t.p0 || (t.plan ? PcS(t.plan) : 0),
      c = t.co && P0 ? PdF(t.co, P0) : [];
    c.length && (l.ch = c);
    if (t.co && t.plan) {
      const p = s
          .filter(h => e.has(h))
          .map(h => [o.ex[h] || "?", e.get(h).map(m => [+m[1] || 0, +m[2] || 0, m[3] === 2 ? 2 : m[3] ? 1 : 0])]),
        u = RpSw(PdF(P0, p), t.sw);
      u.length && (l.dw = u);
    }
  }
  {
    const c = Rr(_o(t), p => s[p], s.length);
    c.length && (l.g = c);
    const J = Object.entries(t.rj || {})
      .map(([p, d]) => [s.indexOf(+p), s.indexOf(+d)])
      .filter(([p, d]) => p >= 0 && d >= 0);
    J.length && (l.j = J);
  }
  const r = t.bw || o.bw;
  return (r && i.some(c => ra(c[0])) && (l.bw = Math.round(r * 10) / 10), l);
}
/* all ticked sets of a report (owner 08.12): a[i] = [[w, r, t]] in the order done, t 0 working / 1 warm-up / 2 ramp-up; 0 = no warm-ups (working list e[i][1] is enough). Old reports have no a. */ function RpAP(
  t,
  n,
) {
  return Array.isArray(t)
    ? t.slice(0, n).map(x =>
        Array.isArray(x)
          ? x
              .slice(0, 40)
              .filter(s => Array.isArray(s))
              .map(s => [Te(s[0], 0, 1e3), Math.round(Te(s[1], 1, 200)), s[2] === 2 ? 2 : s[2] ? 1 : 0])
          : 0,
      )
    : void 0;
}
const RpA = (t, r) => (t && Array.isArray(t.a) && Array.isArray(t.a[r]) && t.a[r].length ? t.a[r] : null);
function KhA(t, r) {
  if (!r || !Array.isArray(r[4])) return 0;
  const A = (t.e || []).map(x => {
    const s = r[4].find(z => z && z[0] === x[0]);
    return s && Array.isArray(s[4]) && s[4].length ? RpAP([s[4]], 1)[0] : 0;
  });
  if (!A.some(x => x) || JSON.stringify(A) === JSON.stringify(t.a)) return 0;
  t.a = A;
  return 1;
}
const RpWc = s =>
  '<span class="chip' +
  (s[2] === 2 ? " lu" : " wu") +
  '"><i>' +
  (s[2] === 2 ? a("П") : a("Р")) +
  "</i>" +
  CwL(s[0]) +
  "<b>×</b>" +
  s[1] +
  "</span>";
function RpCh(A, p, m) {
  let w = 0;
  const K = (P, x) => {
    const M = m && m[x],
      _ = xi(P[0], P[1], M),
      j = _ === " low",
      N = P[2];
    return (
      '<span class="chip' +
      _ +
      '" title="' +
      (j ? a("Ниже плана") : _ ? a("По плану") : "") +
      (N != null ? a(" Отдых перед подходом ") + St(N) : "") +
      '"><i>' +
      (x + 1) +
      "</i>" +
      CwL(P[0]) +
      "<b>×</b>" +
      P[1] +
      (N != null ? "<s>" + St(N) + "</s>" : "") +
      "</span>"
    );
  };
  let h = A.map(s => {
    if (s[2]) return RpWc(s);
    const x = w++;
    return K(p[x] || [s[0], s[1]], x);
  }).join("");
  for (; w < p.length; w++) h += K(p[w], w);
  return '<div class="sets">' + h + "</div>";
}
function RpW(n, A) {
  const W = A && A.filter(s => s[2]);
  return W && W.length ? '<div class="ssmnote"><b>' + y(n) + '</b><div class="sets">' + W.map(RpWc).join("") + "</div></div>" : "";
}
function RpM(A, c) {
  const W = A.filter(v => v[2]).map(v => [v[0], v[1], v[2] === 2 ? 2 : 1]),
    R = A.filter(v => !v[2]).map(v => [v[0], v[1]]);
  if (!Array.isArray(c) || !c.length) return A.map(v => (v[2] ? [v[0], v[1], v[2] === 2 ? 2 : 1] : [v[0], v[1]]));
  c = SoT(c);
  let wi = 0,
    ri = 0;
  const Q = c.map(v => (v[2] ? (wi < W.length ? W[wi++] : [v[0], v[1], v[2] === 2 ? 2 : 1]) : ri < R.length ? R[ri++] : [v[0], v[1]]));
  let L = -1;
  Q.forEach((v, i) => {
    v[2] && (L = i);
  });
  Q.splice(L + 1, 0, ...W.slice(wi));
  return Q.concat(R.slice(ri));
}
function Vi(t, e) {
  if (!Array.isArray(t)) return;
  const n = new Set(),
    s = [];
  for (const i of t.slice(0, 10)) {
    if (!Array.isArray(i)) continue;
    const l = i
      .slice(0, 8)
      .map(r => Math.round(+r))
      .filter(r => r >= 0 && r < e && !n.has(r));
    l.length > 1 && (l.forEach(r => n.add(r)), s.push(l));
  }
  return s.length ? s : void 0;
}
async function Yi(t) {
  try {
    const e = await Hn(t.slice(1));
    return !e || e.t !== "r" || !/^\d{4}-\d{2}-\d{2}$/.test(e.d) || !Array.isArray(e.e)
      ? null
      : {
          ci: CiInU(e.ci),
          bw: +e.bw > 0 ? Te(e.bw, 20, 400) : 0,
          c: String(e.c || "").slice(0, 40),
          un: ga(e.un),
          pid: String(e.pid || "").slice(0, 24),
          n: String(e.n || "").slice(0, 60),
          d: e.d,
          m: Math.round(Te(e.m, 0, 600)),
          e: e.e.slice(0, 20).map(n => [
            String(n[0] || "?").slice(0, 80),
            (Array.isArray(n[1]) ? n[1] : []).slice(0, 30).map(s => {
              const i = [Te(s[0], 0, 1e3), Math.round(Te(s[1], 1, 200))];
              return (
                (i[2] = s[2] != null && s[2] >= 0 ? Math.round(Te(s[2], 0, 3600)) : void 0),
                typeof s[3] == "string" && s[3].trim() && (i[3] = Y(s[3], 120)),
                i
              );
            }),
            Array.isArray(n[2])
              ? Array.isArray(n[2][0])
                ? n[2]
                    .slice(0, 12)
                    .map(s =>
                      s[2]
                        ? [Te(s[0], 0, 1e3), Math.round(Te(s[1], 1, 100)), s[2] === 2 ? 2 : 1]
                        : [Te(s[0], 0, 1e3), Math.round(Te(s[1], 1, 100))],
                    )
                : Array.from({ length: Math.round(Te(n[2][0], 1, 12)) }, () => [Te(n[2][2], 0, 1e3), Math.round(Te(n[2][1], 1, 100))])
              : 0,
            typeof n[3] == "string" ? Y(n[3], 300) : "",
          ]),
          g: Vi(e.g, Math.min(20, e.e.length)),
          j: Array.isArray(e.j)
            ? Object.fromEntries(
                e.j
                  .slice(0, 10)
                  .filter(n => Array.isArray(n) && n[0] >= 0 && n[1] >= 0 && n[0] < 20 && n[1] < 20 && n[0] !== n[1])
                  .map(n => [Math.round(n[0]), Math.round(n[1])]),
              )
            : void 0,
          ch: Pch(e.ch),
          dw: Pch(e.dw),
          k: Array.isArray(e.k) ? e.k.slice(0, 20).map(n => Math.round(Te(n, -1, 12))) : void 0,
          a: RpAP(e.a, Math.min(20, e.e.length)),
        };
  } catch {
    return null;
  }
}
/* swaps during the workout (owner 08.12): «- old» + «+ new» become one row [~|+, new, plan, done, old] */ function RpSw(u, w) {
  if (!Array.isArray(w)) return u;
  const L = c =>
    String(c || "")
      .trim()
      .toLowerCase();
  for (const [on, nn] of w) {
    const j = u.findIndex(x => x[0] === "+" && L(x[1]) === L(nn));
    if (j < 0) continue;
    const m = u.findIndex(x => x[0] === "-" && L(x[1]) === L(on));
    m >= 0 ? ((u[j] = ["~", u[j][1], u[m][2], u[j][3], String(on).slice(0, 80)]), u.splice(m, 1)) : (u[j][4] = String(on).slice(0, 80));
  }
  return u;
}
const Pch = t =>
    Array.isArray(t)
      ? t
          .slice(0, 20)
          .filter(n => Array.isArray(n))
          .map(n => {
            const r = [n[0] === "+" || n[0] === "-" ? n[0] : "~", String(n[1] || "?").slice(0, 80), Pz(n[2]), Pz(n[3])];
            return (typeof n[4] == "string" && n[4] && (r[4] = n[4].slice(0, 80)), r);
          })
      : void 0,
  Pz = t =>
    Array.isArray(t) ? t.slice(0, 12).map(e => [Te(e[0], 0, 1e3), Math.round(Te(e[1], 0, 100)), e[2] === 2 ? 2 : e[2] ? 1 : 0]) : 0;
/* coach plan vs plan the client trained by: + added, - removed, ~ sets changed */ /* same sets (owner 09.12, Н3): a weight written where the coach left 0 is not a change; reps, set types and the count still count */ function PdE(
  t,
  e,
) {
  /* the order of types is not a change */ const n = c =>
      SoT((c || []).map(p => [Math.round((+p[0] || 0) * 100) / 100, +p[1] || 0, p[2] === 2 ? 2 : p[2] ? 1 : 0])),
    s = n(t),
    i = n(e);
  return s.length === i.length && s.every((l, r) => l[1] === i[r][1] && l[2] === i[r][2] && (!l[0] || l[0] === i[r][0]));
}
function PdF(t, e) {
  const n = c =>
      String(c || "")
        .trim()
        .toLowerCase(),
    i = [];
  for (const [c, p] of t) {
    const d = e.find(u => n(u[0]) === n(c));
    d ? !PdE(p, d[1]) && i.push(["~", c, p, d[1]]) : i.push(["-", c, p, 0]);
  }
  for (const [c, p] of e) t.some(d => n(d[0]) === n(c)) || i.push(["+", c, 0, p]);
  return i.slice(0, 20);
}
function Pf(t) {
  return (
    (t || []).map(e => (e[2] === 2 ? a("П") + " " : e[2] ? a("Р") + " " : "") + (e[0] > 0 ? Nt(e[0]) : "—") + "×" + e[1]).join(", ") +
    (t && t.some(e => e[0] > 0) ? " " + Z() : "")
  );
}
function PgH(t, w) {
  const F = x => (Array.isArray(x) ? x.filter(([e, n, s, i, o0]) => o0 || e !== "~" || (!PdE(s, i) && !ce(n))) : x);
  ((t = F(t)), (w = F(w)));
  const b = t && t.length,
    d = w && w.length;
  if (!b && !d) return "";
  const sub = x => '<div class="muted" style="margin-top:8px;font-weight:600">' + x + "</div>";
  return (
    '<div class="plan" style="margin-top:12px;border-color:var(--warn,#F2B233)"><div class="eyebrow">✏️ ' +
    a("Клиент изменил ваш план") +
    "</div>" +
    (b ? sub(a("Перед тренировкой")) + PgL(t) : "") +
    (d
      ? sub(a("Во время тренировки")) +
        '<ul class="clist" style="margin-top:6px">' +
        w
          .map(([e, n, s, i, o0]) =>
            o0
              ? "<li><b>" +
                y(o0) +
                "</b>" +
                (s ? " (" + a("по плану") + ": " + Pf(s) + ")" : "") +
                " — " +
                a("заменил на") +
                " <b>" +
                y(n) +
                "</b>: " +
                a("сделал") +
                ": " +
                Pf(i) +
                "</li>"
              : "<li><b>" +
                (ce(n) ? "❤️ " : "") +
                y(n) +
                "</b> — " +
                (e === "+"
                  ? a("добавил") + (ce(n) ? "" : ": " + Pf(i))
                  : e === "-"
                    ? a("пропустил") + (ce(n) ? "" : " (" + a("по плану") + ": " + Pf(s) + ")")
                    : a("по плану") + ": " + Pf(s) + " → " + a("сделал") + ": " + Pf(i)) +
                "</li>",
          )
          .join("") +
        "</ul>"
      : "") +
    "</div>"
  );
}
function PgL(t) {
  return (
    '<ul class="clist" style="margin-top:6px">' +
    t
      .map(
        ([e, n, s, i]) =>
          "<li><b>" +
          (ce(n) ? "❤️ " : "") +
          y(n) +
          "</b> — " +
          (e === "+"
            ? a("добавил") + (ce(n) ? "" : ": " + Pf(i))
            : e === "-"
              ? a("убрал") + (ce(n) ? "" : " (" + a("было") + ": " + Pf(s) + ")")
              : a("было") + ": " + Pf(s) + " → " + a("стало") + ": " + Pf(i)) +
          "</li>",
      )
      .join("") +
    "</ul>"
  );
}
/* planned sets from index K on, as "not done" lines (report and early-finish dialog) */ function ExNd(d, K, cls) {
  let w = 0;
  const L = d
    .map((b, v) => {
      const T = b[2] === 2 ? a("Подводящий") : b[2] ? a("Разминка") : a("Рабочий подход") + " " + ++w;
      return v < K ? "" : "<li><b>" + T + "</b> · " + (b[0] > 0 ? Nt(b[0]) + " " + Z() : "—") + " × " + b[1] + "</li>";
    })
    .join("");
  return '<div class="exnd' + (cls || "") + '"><b>✕ ' + a("Не выполнено") + '</b><ul class="exndl">' + L + "</ul></div>";
}
function gs(t) {
  let e = 0,
    n = 0,
    s = 0,
    i = 0;
  const l = [];
  for (let x = 0; x < t.e.length; x++) {
    const [r, c, p] = t.e[x];
    i += c.length;
    for (const [d, u, h] of c) ((s += nn(r, d, t.bw, !0) * u), h != null && l.push(h));
    if (p) {
      const K = t.k && t.k[x] >= 0 ? t.k[x] : null;
      if (K != null) {
        ((n += p.length), (e += Math.min(K, p.length)));
        continue;
      }
      const d = p.filter(u => !u[2]).length;
      ((n += d), (e += Math.min(c.length, d)));
    }
  }
  return { done: e, plan: n, t: s, n: i, pct: n ? Math.round((100 * e) / n) : null, rest: Le(l) };
}
function Zr(t) {
  const e = gs(t),
    n = z(t.d);
  return (
    '<button class="hist" data-a="ropen" data-x="' +
    y(t.id) +
    '"><div class="d"><span class="num">' +
    n.getDate() +
    "</span><small>" +
    ie[n.getMonth()] +
    '</small></div><div style="min-width:0"><div class="names">' +
    (t.sn ? "" : '<span class="rnew">' + a("новый") + "</span>") +
    y(t.c || a("Клиент")) +
    (t.n ? " · «" + y(t.n) + "»" : "") +
    '</div><div class="sub">' +
    (e.pct != null ? '<span class="meta ' + (e.pct >= 100 ? "done" : "miss") + a('">план ') + e.pct + "%</span> · " : "") +
    e.n +
    a(" раб. подходов · ") +
    t.m +
    a(" мин</div></div>") +
    '<div class="t"><span class="num">' +
    oe(e.t) +
    "</span><small>" +
    Z() +
    "</small></div></button>"
  );
}
function Ba(t, e) {
  const n = gs(t);
  let s =
    (e === "prev" ? a('<div class="demo"><span>Так отчёт увидит тренер, когда откроет ссылку.</span></div>') : "") +
    a('<div class="eyebrow">Отчёт · ') +
    y((e === "prev" || !CiOn ? t.c : Qt(t)) || a("Клиент")) +
    '</div><h1 style="margin:6px 0 4px">' +
    y(t.n || a("Тренировка")) +
    '</h1><p class="muted" style="margin:0 0 14px">' +
    La(t.d) +
    '</p><div class="tiles two"><div class="tile"><span class="num' +
    (n.pct != null ? (n.pct >= 100 ? " meta done" : " meta miss") : "") +
    '">' +
    (n.pct != null ? n.pct + "%" : "—") +
    a("</span><small>план выполнен</small></div>") +
    '<div class="tile"><span class="num">' +
    oe(n.t) +
    a("</span><small>общий тоннаж, ") +
    Z() +
    '</small></div><div class="tile"><span class="num">' +
    Mt(t.m * 6e4) +
    a("</span><small>время тренировки</small></div>") +
    '<div class="tile"><span class="num">' +
    (n.rest ? St(n.rest.avg) : "—") +
    a("</span><small>средний отдых</small></div></div>") +
    a('<p class="muted" style="margin:10px 2px 0;font-size:13px">Рабочих подходов: ') +
    n.n +
    "</p>" +
    PgH(t.ch, t.dw) +
    '<div class="stack" style="margin-top:12px">';
  const i = Vi(t.g, t.e.length) || [];
  let l = 0;
  for (let r = 0; r < t.e.length; r++) {
    const [c, p, d, u] = t.e[r],
      h = i.find(b => b.includes(r));
    if (h) {
      if (h[0] !== r) continue;
      const b = h.map(x => t.e[x]),
        SL = SsJ(h, t.j),
        SC = SL.map(x => x.flatMap(M => t.e[M][1])),
        v = b.every(([, x, M]) => !M || x.length >= M.filter(_ => !_[2]).length);
      s +=
        '<div class="det-ex ssdet"><div class="plan-h">' +
        Dr(
          SL.map(x => x.map(M => t.e[M][0]).join(" → ")),
          String.fromCharCode(65 + l++),
        ) +
        '<span class="meta ' +
        (v ? "done" : "miss") +
        '" style="white-space:nowrap">' +
        (v ? "✓ " : "") +
        Math.max(...SC.map(x => x.length)) +
        " " +
        a("кругов") +
        "</span></div>" +
        (b.some(x => x[2])
          ? '<div class="target">' +
            a("План") +
            "</div>" +
            b.map(x => (x[2] ? '<div class="sspl"><b>' + y(x[0]) + "</b><span>" + Br({ s: x[2] }) + "</span></div>" : "")).join("") +
            '<div class="target" style="margin-top:4px">' +
            a("Сделано") +
            "</div>"
          : "") +
        Ri(
          SC,
          x => '<span class="chip">' + CwL(x[0]) + "<b>×</b>" + x[1] + "</span>",
          x => (x && x[2] != null ? x[2] : null),
        ) +
        h.map(x => RpW(t.e[x][0], RpA(t, x))).join("") +
        b
          .map(x => {
            const M = x[1].some(j => j[3])
                ? '<ul class="clist">' +
                  x[1].map((j, N) => (j[3] ? "<li><b>" + (N + 1) + "</b> · " + y(j[3]) + "</li>" : "")).join("") +
                  "</ul>"
                : "",
              _ = zn(x[3], "me").replace(a("Ваша заметка"), a("Заметка клиента"));
            return M || _ ? '<div class="ssmnote"><b>' + y(x[0]) + "</b>" + M + _ + "</div>" : "";
          })
          .join("") +
        Me([].concat(...b.map(x => x[1] || [])), (b[0] && b[0][1]) || []) +
        "</div>";
      continue;
    }
    if (ce(c)) {
      s +=
        '<div class="det-ex"><div class="plan-h"><h3>❤️ ' +
        y(c) +
        '</h3><span class="meta ' +
        (p.length ? "done" : "miss") +
        '" style="white-space:nowrap">' +
        (p.length ? "✓ " + a("Кардио выполнено") : a("Не выполнено")) +
        "</span></div>" +
        (d || !t.e.some(x => Array.isArray(x[2])) ? "" : a('<div class="target">Вне плана</div>')) +
        zn(u, "me").replace(a("Ваша заметка"), a("Заметка клиента")) +
        "</div>";
      continue;
    }
    const _Y0 = Yt;
    Yt = (t.pu && t.pu[c]) || o.unit || "kg";
    const m = d ? d.filter(b => !b[2]) : null,
      K = d && t.k && t.k[r] >= 0 ? Math.min(t.k[r], d.length) : null,
      f = !d || (K != null ? K >= d.length : p.length >= m.length);
    s +=
      '<div class="det-ex"><div class="plan-h"><h3>' +
      y(c) +
      "</h3>" +
      (d
        ? '<span class="meta ' +
          (f ? "done" : "miss") +
          '" style="white-space:nowrap">' +
          (f ? "✓ " : "") +
          (K != null ? K + a(" из ") + d.length : p.length + a(" из ") + m.length) +
          "</span>"
        : "") +
      "</div>" +
      (d
        ? a('<div><div class="target">План</div>') +
          Vs(d, null, c, null, Yt) +
          (K != null && K > 0 && K < d.length ? ExNd(d, K) : "") +
          a('</div><div class="target" style="margin-top:4px">Сделано</div>')
        : t.e.some(x => Array.isArray(x[2]))
          ? a('<div class="target">Вне плана</div>')
          : "") +
      (RpA(t, r)
        ? RpCh(RpA(t, r), p, m)
        : p.length
          ? '<div class="sets">' +
            p
              .map(([b, v], x) => {
                const M = m && m[x],
                  _ = xi(b, v, M),
                  j = _ === " low",
                  N = p[x][2];
                return (
                  '<span class="chip' +
                  _ +
                  '" title="' +
                  (j ? a("Ниже плана") : _ ? a("По плану") : "") +
                  (N != null ? a(" Отдых перед подходом ") + St(N) : "") +
                  '"><i>' +
                  (x + 1) +
                  "</i>" +
                  CwL(b) +
                  "<b>×</b>" +
                  v +
                  (N != null ? "<s>" + St(N) + "</s>" : "") +
                  "</span>"
                );
              })
              .join("") +
            "</div>"
          : a('<div class="meta miss">Не выполнено</div>')) +
      (!RpA(t, r) && K != null && K > p.length
        ? '<p class="muted" style="margin:6px 2px 0;font-size:13px">+ ' +
          (K - p.length) +
          " " +
          a("разминочных или подводящих подходов (в тоннаж не входят)") +
          "</p>"
        : "") +
      (p.some(b => b[3])
        ? '<ul class="clist">' + p.map((b, v) => (b[3] ? "<li><b>" + (v + 1) + "</b> · " + y(b[3]) + "</li>" : "")).join("") + "</ul>"
        : "") +
      zn(u, "me").replace(a("Ваша заметка"), a("Заметка клиента")) +
      Me(p) +
      "</div>";
    Yt = _Y0;
  }
  return (
    (s += "</div>"),
    e === "new"
      ? (s += a(
          '<button class="btn primary wide" style="margin-top:16px" data-a="racR">Сохранить отчёт</button><button class="btn wide" style="margin-top:8px" data-a="close">Не сейчас</button>',
        ))
      : e === "saved"
        ? (s +=
            '<div class="stack" style="margin-top:16px;gap:8px"><button class="btn primary wide" data-a="rnext" data-x="f:' +
            y(t.id) +
            '">📝 ' +
            a("Составить следующий план по отчёту") +
            '</button><p class="muted" style="margin:0 2px 4px;font-size:13px">' +
            a(
              "Откроется новый план для клиента с весами и повторами, которые он сделал. Поправьте, что нужно (например, +5% к весам), выберите дату и отправьте.",
            ) +
            '</p><button class="btn wide" data-a="rmove" data-x="' +
            y(t.id) +
            '">🔁 ' +
            a("Перенести на следующую неделю") +
            '</button><p class="muted" style="margin:0 2px 4px;font-size:13px">' +
            a("Сразу создастся план для клиента на ") +
            E(ap(t)) +
            a(" — те же упражнения и веса. Его можно изменить и отправить из карточки клиента.") +
            "</p>" +
            (t.e.some(r => r[2])
              ? '<button class="btn wide" data-a="rnext" data-x="p:' +
                y(t.id) +
                '">' +
                a("Повторить этот план") +
                '</button><p class="muted" style="margin:0 2px;font-size:13px">' +
                a("Новый план с теми весами, что были запланированы, а не сделаны.") +
                "</p>"
              : "") +
            '</div><button class="btn danger wide" style="margin-top:16px" data-a="rdel" data-x="' +
            y(t.id) +
            '">' +
            (o.confirm === "rdel" ? a("Нажмите ещё раз, чтобы удалить") : a("Удалить отчёт")) +
            "</button>")
        : (s += a('<button class="btn wide" style="margin-top:16px" data-a="close">Закрыть</button>')),
    s +
      (e !== "prev"
        ? a('<p class="note">Зелёная рамка: подход выполнен по плану. Красная: меньше повторов или веса, чем в плане.</p>')
        : "")
  );
}
const Ye = t => "https://t.me/" + Yn + "/" + is + "?startapp=" + t;
/* 21.12 (owner: coaches' saves stopped after sending plans): Telegram minimizes the mini app when the share window opens, a CloudStorage write still running was cut and left orphan chunks — wait for it (≤4 s) first */ function $e(
  t,
  e,
) {
  const u = "https://t.me/share/url?url=" + encodeURIComponent(t) + "&text=" + encodeURIComponent(e),
    go = () => {
      B && B.openTelegramLink ? B.openTelegramLink(u) : window.open(u, "_blank");
    },
    P = Object.values(xe)
      .map(x => x && x.wait)
      .filter(Boolean);
  if (!P.length) return go();
  tt(NtT(["Сохраняю…", "Зберігаю…", "Saving…"]));
  Promise.race([Promise.allSettled(P), new Promise(r => setTimeout(r, 4e3))]).then(go);
}
function ms(t, e, n) {
  const s = () => {
      n && (n.textContent = a("Скопировано"));
    },
    i = () => {
      const l = w(e);
      (l && (l.focus(), l.select()), n && (n.textContent = a("Выделено, скопируйте")));
    };
  try {
    navigator.clipboard.writeText(t).then(s, i);
  } catch {
    i();
  }
}
function Ji(t, e) {
  return (
    a('<h3>Отправить план клиенту</h3><p class="muted" style="margin:6px 0 14px;font-size:14px">') +
    y(t.who) +
    " · " +
    La(t.date) +
    " · «" +
    y(t.name || a("Тренировка")) +
    "»</p>" +
    (o._send && o._send.dv && o._send.id === t.id ? IbOk(t.who).replace('class="ibok"', 'class="ibok" style="margin:0 0 14px"') : "") +
    (ht ? a('<button class="btn primary wide" data-a="sendtg">Выбрать чат в Telegram</button>') : "") +
    a(
      '<label class="flabel" for="linkbox" style="margin-top:14px">Ссылка на план</label><textarea class="linkbox" id="linkbox" rows="3" readonly>',
    ) +
    y(e) +
    "</textarea>" +
    a(
      '<div class="btnrow" style="margin-top:8px"><button class="btn" data-a="copylink">Скопировать</button><button class="btn" data-a="rprev">Как увидит клиент</button></div>',
    ) +
    a('<p class="note">План появится у клиента на ') +
    E(t.date) +
    a(" с вашими весами и подходами. После тренировки клиент сможет отправить вам отчёт.</p>")
  );
}
function tc(t) {
  const e = new Set(t.lb || []);
  return t.i.map(([i, l, r, c], p) => {
    let d = o.ex.findIndex(h => h.toLowerCase() === i.toLowerCase());
    d < 0 && (o.ex.push(i), (d = o.ex.length - 1));
    const u = { x: d, s: l };
    return (e.has(p) && (u.u = "lb"), r && (u.c = r), c === 1 && (u.ss = 1), u);
  });
}
const PcS = t => t.map(e => [o.ex[e.x] || "?", (e.s || []).map(n => [+n[0] || 0, +n[1] || 0, n[2] === 2 ? 2 : n[2] ? 1 : 0])]);
