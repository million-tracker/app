const Fa =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>';
function _i(t) {
  if (((t = String(t || "").trim()), !t)) return !1;
  const e = (o.cl || []).find(l => I(l.n, t)),
    n = (() => {
      try {
        return ha().toLowerCase();
      } catch {
        return "";
      }
    })(),
    s = (() => {
      try {
        return String(Ve(t) || (e && (e.un || e.u)) || "")
          .replace(/^@/, "")
          .toLowerCase();
      } catch {
        return "";
      }
    })();
  if (n && s && n === s) return !0;
  if (e && e.man) return !1;
  const i = we();
  return !!(i && I(i, t));
}
function Hp() {
  const t = new Map();
  if (!de("coach") && o.home !== "coach") return t;
  for (const e of o.reps) {
    const n = Qt(e);
    _i(n) || t.set(n, (t.get(n) || 0) + 1);
  }
  return t;
}
function Hr(t) {
  const e = me(t);
  if (!e)
    return (
      "<h2>" +
      a("Эта неделя") +
      '</h2><div class="kbnote" style="margin:0"><p class="muted" style="margin:0">' +
      a("Сводка появится, когда клиент откроет вам доступ к прогрессу и питанию.") +
      "</p></div>"
    );
  const n = q(new Date(Ra(Date.now()))),
    s = (e.h || []).filter(m => m[0] >= n);
  let i = 0,
    l = 0;
  for (const m of s) for (const f of m[4] || []) for (const [b, v] of f[1] || []) (i++, (l += (+b || 0) * (+v || 0)));
  const r = (e.bw && e.bw.length ? e.bw[e.bw.length - 1][1] : 0) || +e.cw || 0,
    c = (+e.met > 0 && +e.met < 20 ? +e.met : 0) || o.met || 5,
    p = s.reduce((m, f) => {
      const b = f[3] || r;
      return m + (b ? c * b * ((+f[1] || 0) / 60) : 0);
    }, 0),
    d = (e.f && e.f.e) || {},
    u = { k: 0, p: 0, f: 0, c: 0 };
  let h = !1;
  for (const [m, f] of Object.entries(d))
    m >= n && Array.isArray(f) && ((u.k += +f[0] || 0), (u.p += +f[1] || 0), (u.f += +f[2] || 0), (u.c += +f[3] || 0), (h = h || f[0] > 0));
  return (
    "<h2>" +
    a("Эта неделя") +
    " · " +
    Tr() +
    '</h2><div class="tiles"><div class="tile wk"><i class="twm" aria-hidden="true">Workout</i><span class="num">' +
    s.length +
    "</span><small>" +
    a("тренировок") +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">Sets</i><span class="num">' +
    i +
    "</span><small>" +
    a("рабочих подходов") +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:27px">Weight</i><span class="num">' +
    at(Math.round(bt(l) / 100) / 10) +
    "</span><small>" +
    (qt() ? a("тыс. lb тоннаж") : a("тонн тоннаж")) +
    '</small></div></div><div class="tiles two" style="margin-top:10px"><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:58px">Kkal</i><span class="num">' +
    (h ? et(u.k) : "—") +
    "</span><small>" +
    a("ккал съедено") +
    '</small><small style="display:block;margin-top:4px">' +
    (h ? a("Б") + " " + pt(u.p) + " · " + a("Ж") + " " + pt(u.f) + " · " + a("У") + " " + pt(u.c) : a("нет данных о питании клиента")) +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:56px">Burn</i><span class="num">' +
    (r || s.some(m => m[3]) ? (p ? "≈" + et(Math.round(p)) : "0") : "—") +
    "</span><small>" +
    a("ккал сожжено") +
    "</small>" +
    (r || s.some(m => m[3]) ? "" : '<small style="display:block;margin-top:4px">' + a("клиент не указал вес") + "</small>") +
    '</div></div><p class="muted" style="font-size:12px;margin:8px 2px 0">' +
    a("По данным клиента") +
    (e.at ? " · " + a("обновлено ") + Sl(e.at) : "") +
    (r ? " · " + a("вес") + " " + Nt(r) + " " + Z() : "") +
    "</p>"
  );
}
function Tr() {
  const t = new Date(Ra(Date.now())),
    e = dt(t, 6);
  return t.getDate() + (t.getMonth() !== e.getMonth() ? " " + ie[t.getMonth()] : "") + "–" + e.getDate() + " " + ie[e.getMonth()];
}
function Tp() {
  const t = Ra(Date.now()),
    e = o.hist.filter(i => i.s >= t);
  let n = 0,
    s = 0;
  return (
    e.forEach(i => {
      const l = ye(i.sets, i.bw);
      ((n += l.n), (s += l.t));
    }),
    "<h2>" +
      a("Эта неделя") +
      " · " +
      Tr() +
      '</h2><div class="tiles"><div class="tile wk"><i class="twm" aria-hidden="true">Workout</i><span class="num">' +
      e.length +
      a("</span><small>тренировок</small></div>") +
      '<div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">Sets</i><span class="num">' +
      n +
      a("</span><small>рабочих подходов</small></div>") +
      '<div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:27px">Weight</i><span class="num">' +
      at(Math.round(bt(s) / 100) / 10) +
      "</span><small>" +
      (qt() ? a("тыс. lb тоннаж") : a("тонн тоннаж")) +
      "</small></div></div>" +
      (() => {
        const i = q(new Date(t)),
          l = $a(
            Object.entries(o.eatT)
              .filter(([p]) => p >= i)
              .map(([, p]) => p),
          ),
          r = e.reduce((p, d) => p + (ca(d) || 0), 0),
          c = l.k > 0;
        return (
          '<div class="tiles two" style="margin-top:10px"><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:58px">Kkal</i><span class="num">' +
          (c ? et(l.k) : "—") +
          "</span><small>" +
          a("ккал съедено") +
          "</small>" +
          (c
            ? '<small style="display:block;margin-top:4px">' +
              a("Б") +
              " " +
              pt(l.p) +
              " · " +
              a("Ж") +
              " " +
              pt(l.f) +
              " · " +
              a("У") +
              " " +
              pt(l.c) +
              "</small>"
            : '<small style="display:block;margin-top:4px">' + a("составьте меню в «Питании»") + "</small>") +
          '</div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:56px">Burn</i><span class="num">' +
          (o.bw ? (r ? "≈" + et(r) : "0") : "—") +
          "</span><small>" +
          a("ккал сожжено") +
          "</small>" +
          "</div></div>"
        );
      })() +
      '<div style="margin-top:10px">' +
      (o.bw
        ? '<button class="bwrow" data-a="cal"><span>' +
          a("Ваш вес для подсчёта расхода калорий:") +
          " <b>" +
          Nt(o.bw) +
          " " +
          Z() +
          '</b></span><span class="go">' +
          a("Изменить") +
          "</span></button>"
        : '<button class="bwrow" data-a="cal"><span>' +
          a("Укажите свой вес для подсчёта расхода калорий") +
          '</span><span class="go">' +
          a("Указать") +
          "</span></button>") +
      "</div>"
  );
}
function _p() {
  const t = [...Hp().keys()];
  for (const S of o.plans) S.who && !_i(S.who) && (de("coach") || o.home === "coach") && !t.some(L => I(L, S.who)) && t.push(S.who);
  (!o.hf.startsWith("c:") || !t.includes(o.hf.slice(2))) && (o.hf = "me");
  const e = (S, L) => '<button data-a="hf" data-x="' + y(S) + '" aria-pressed="' + (o.hf === S) + '">' + L + "</button>";
  let n = cs();
  o.hf.startsWith("c:") && (n += Ci(o.hf.slice(2), a("История"), "hf", "me"));
  {
    const S = o.hf.startsWith("c:") ? o.hf.slice(2) : "",
      L = ClR().filter(J => !I(J.n, S));
    S &&
      !ClR().some(J => I(J.n, S)) &&
      L.length &&
      (n +=
        '<div class="kbnote" style="margin:0 0 12px"><p style="margin:0 0 8px">' +
        a("«") +
        y(S) +
        a("» нет в списке клиентов. Это кто-то из них? Отчёты будут показаны у выбранного клиента.") +
        '</p><div style="display:flex;flex-wrap:wrap;gap:8px">' +
        L.map(
          J =>
            '<button class="pill" style="border:1px solid color-mix(in srgb,var(--accent) 45%,transparent)" data-a="repmerge" data-x="' +
            y(S) +
            "|" +
            y(J.n) +
            '">' +
            y(J.n) +
            "</button>",
        ).join("") +
        "</div></div>");
  }
  const s = o.hf === "me",
    i = !s;
  (s ? (n += '<div class="wkbox">' + Tp() + "</div>") : (n += '<div class="wkbox">' + Hr(o.hf.slice(2)) + "</div>"),
    s &&
      o._trash === void 0 &&
      ((o._trash = null),
      Mi()
        .then(S => {
          S.length && o.tab === "hist" && A();
        })
        .catch(ErB)),
    s && !LK() && (n += '<button class="btn wide hplan" data-a="calplan">' + a("+ Запланировать тренировку") + "</button>"));
  const l = S => o.hf === "all" || o.hf === "reps" || (o.hf.startsWith("c:") && Qt(S) === o.hf.slice(2)),
    r = S => (S.who ? i && I(S.who, o.hf.slice(2)) : s),
    c = new Date(),
    p = new Date(c.getFullYear(), c.getMonth() + o.mOff, 1),
    d = p.getMonth(),
    u = q(p).slice(0, 7),
    h = mt(),
    m = dt(p, -((p.getDay() + 6) % 7)),
    f = [];
  if (s)
    for (const S of o.hist) {
      const L = q(S.s);
      L.slice(0, 7) === u && f.push({ k: L, t: "w", o: S, ts: S.s });
    }
  if (i) for (const S of o.reps) l(S) && S.d.slice(0, 7) === u && f.push({ k: S.d, t: "r", o: S, ts: z(S.d).getTime() + 432e5 });
  const b = o.plans.filter(S => S.date && S.date.slice(0, 7) === u && r(S) && !S.done),
    v = new Map(),
    x = (S, L) => {
      (v.has(S) || v.set(S, { w: 0, r: 0, p: 0, ok: 0, miss: 0 }), v.get(S)[L]++);
    };
  (f.forEach(S => x(S.k, S.t)), b.forEach(S => x(S.date, "p")));
  const M = new Set();
  if (i) {
    const S = me(o.hf.slice(2));
    if (S && S.h) for (const L of S.h) M.add(L[0]);
  }
  for (const [S, L] of v) {
    const J = b.filter($ => $.date === S);
    ((L.w || L.r || M.has(S) || J.some($ => $.st === "done")) && (L.ok = 1),
      (J.some($ => $.st === "miss") || (S < h && J.some($ => $.st !== "done") && !L.ok)) && (L.miss = 1));
  }
  for (const S of M) S.slice(0, 7) === u && !v.has(S) && v.set(S, { w: 0, r: 0, p: 0, ok: 1, miss: 0 });
  o.mSel && o.mSel.slice(0, 7) !== u && (o.mSel = null);
  let _ = p.toLocaleDateString(ia, { month: "long", year: "numeric" });
  ((_ = _.charAt(0).toUpperCase() + _.slice(1)),
    (n +=
      '<div class="week" id="hcal"><div class="week-head"><button data-a="mnav" data-x="-1" aria-label="' +
      a("Предыдущий месяц") +
      '">‹</button><div><b>' +
      _ +
      "</b><small>" +
      (o.mOff === 0 ? a("Этот месяц") : '<span data-a="mnow" style="color:var(--accent);cursor:pointer">' + a("К сегодня") + "</span>") +
      '</small></div><button data-a="mnav" data-x="1" aria-label="' +
      a("Следующий месяц") +
      '">›</button></div><div class="mgrid">' +
      le.map(S => '<span class="wh">' + S + "</span>").join("")));
  for (let S = 0; S < 42; S++) {
    const L = dt(m, S);
    if (S >= 35 && L.getMonth() !== d) break;
    const J = q(L),
      $ = L.getMonth() === d,
      it = v.get(J);
    n +=
      '<button class="mday' +
      ($ ? "" : " out") +
      (J === h ? " today" : "") +
      (o.mSel === J ? " sel" : "") +
      (J < h && !it ? " past" : "") +
      '" data-a="cday" data-x="' +
      J +
      '" data-d="' +
      J +
      '">' +
      L.getDate() +
      '<span class="dots">' +
      (it && it.ok && !it.miss ? '<i class="ck">✓</i>' : it && it.miss ? '<i class="xk">✕</i>' : it && it.p ? '<i class="pl"></i>' : "") +
      (s ? ZapDt(J) : "") +
      "</span></button>";
  }
  const j = f.filter(S => S.t === "w").length,
    N = f.filter(S => S.t === "r").length,
    U = f.reduce((S, L) => S + (L.t === "w" ? ye(L.o.sets, L.o.bw).t : gs(L.o).t), 0);
  n +=
    '</div><div class="mleg"><span><b style="color:var(--accent)">✓</b>' +
    a("выполнено") +
    '</span><span><b style="color:var(--danger,#FF5B47)">✕</b>' +
    a("не выполнено") +
    '</span><span><i style="background:transparent;box-shadow:inset 0 0 0 2px var(--accent)"></i>' +
    a("план") +
    '</span></div><div class="week-sum">' +
    (f.length
      ? (s && j ? "<b>" + j + "</b> " + a("тренир.") + " · " : "") +
        (N ? "<b>" + N + "</b> " + a("отчёт.") + " · " : "") +
        "<b>" +
        oe(U) +
        "</b> " +
        Z()
      : a("В этом месяце пока пусто")) +
    "</div>" +
    (b.length && (s || i) ? '<p class="muted cdhint">↔ ' + a("Зажмите день с планом и перетащите на другой день.") + "</p>" : "") +
    "</div>";
  const D =
    LK() && !HSh()
      ? f.filter(S => S.t === "w" && S.o && S.o.from && (!o.mSel || S.k === o.mSel))
      : o.mSel
        ? f.filter(S => S.k === o.mSel)
        : f;
  if (o.mSel) {
    const S = z(o.mSel);
    n +=
      '<div class="h2row"><h2>' +
      Ee[(S.getDay() + 6) % 7] +
      ", " +
      S.getDate() +
      " " +
      Mn[S.getMonth()] +
      '</h2><button class="dayclr" data-a="cday" data-x="">' +
      a("Весь месяц") +
      "</button></div>" +
      (s ? ZapDy(o.mSel) : "");
  } else
    n +=
      LK() && !HSh()
        ? '<div class="kbnote" style="margin:22px 0 0"><p style="margin:0">🔒 ' +
          a("История тренировок — по подписке. Планы от тренера открыты.") +
          "</p></div>"
        : '<h2 style="margin-top:22px">' + a("За месяц") + "</h2>";
  if (
    (D.sort((S, L) => L.ts - S.ts),
    D.length
      ? (n +=
          '<div class="hrows">' +
          D.map(S => {
            const L = z(S.k);
            if (S.t === "w") {
              const it = S.o,
                vt = Qn(it.sets),
                Ht = [...vt.keys()].map(P => o.ex[P] || "?");
              return (
                '<button class="hrow" data-a="wk" data-x="' +
                y(it.id) +
                '"><span class="dd"><b>' +
                L.getDate() +
                "</b><small>" +
                le[(L.getDay() + 6) % 7] +
                '</small></span><span class="tt"><b>' +
                y(it.pname || Ht.slice(0, 2).join(", ")) +
                '</b><small><i style="background:var(--good)"></i>' +
                (it.pname ? y(Ht.length + " " + a("упр.")) : y(Ht.length > 2 ? "+" + (Ht.length - 2) + " " + a("упр.") : "")) +
                (it.pname || Ht.length > 2 ? " · " : "") +
                st((it.e || it.s) - it.s) +
                a(" мин") +
                '</small></span><span class="tn">' +
                oe(ye(it.sets, it.bw).t) +
                "<small>" +
                Z() +
                "</small></span></button>"
              );
            }
            const J = S.o,
              $ = gs(J);
            return (
              '<button class="hrow" data-a="ropen" data-x="' +
              y(J.id) +
              '"><span class="dd"><b>' +
              L.getDate() +
              "</b><small>" +
              le[(L.getDay() + 6) % 7] +
              '</small></span><span class="tt"><b>' +
              (J.sn ? "" : '<span class="rnew">' + a("новый") + "</span>") +
              y(J.n || a("Тренировка")) +
              '</b><small><i style="background:var(--accent)"></i>' +
              $.n +
              a(" раб. подх.") +
              ($.pct != null ? ' · <span class="meta ' + ($.pct >= 100 ? "done" : "miss") + '">' + $.pct + "%</span>" : "") +
              '</small></span><span class="tn">' +
              oe($.t) +
              "<small>" +
              Z() +
              "</small></span></button>"
            );
          }).join("") +
          "</div>")
      : !LK() &&
        (!o.mSel || !(b.some(S => S.date === o.mSel) || (s && ZapMy(o.mSel).length))) &&
        (n +=
          '<div class="empty sm">' +
          (o.mSel
            ? o.mSel >= h
              ? a("На этот день ничего не запланировано.")
              : a("В этот день тренировки не было.")
            : a("В этом месяце тренировок нет.")) +
          "</div>"),
    o.mSel)
  )
    for (const S of b.filter(L => L.date === o.mSel)) n += '<div style="margin-top:10px">' + Da(S) + "</div>";
  return (
    s &&
      !LK() &&
      o._trash &&
      o._trash.length &&
      (n +=
        '<button class="bwrow" style="margin-top:22px" data-a="wtrash"><span>🗑 ' +
        a("Недавно удалённые") +
        ": <b>" +
        o._trash.length +
        '</b></span><span class="go">' +
        a("Открыть") +
        "</span></button>"),
    n
  );
}
function Cp(t) {
  const e = [];
  for (const n of [...o.hist].reverse()) {
    const s = n.sets.filter(r => r[0] === t && !r[3]);
    if (!s.length) continue;
    const i = r => nn(o.ex[t], r[1], n.bw);
    let l = s[0];
    for (const r of s) tn(i(r), r[2]) > tn(i(l), l[2]) && (l = r);
    e.push({ d: n.s, id: n.id, best: l, e: tn(i(l), l[2]), t: ye(s, n.bw).t, n: s.length });
  }
  return e;
}
/* peaks and dips of a chart line glow (owner 03.12): point higher/lower than both neighbours (a flat neighbour counts once) */ function XtR(
  c,
  N,
) {
  if (N <= 0 || N >= c.length - 1) return 0;
  const a0 = c[N - 1],
    v = c[N],
    b0 = c[N + 1];
  return (v >= a0 && v >= b0 && (v > a0 || v > b0)) || (v <= a0 && v <= b0 && (v < a0 || v < b0)) ? 1 : 0;
}
function _r(t) {
  if (t.length < 2) return a('<div class="chart"><div class="cap">График появится после второй тренировки с этим упражнением.</div></div>');
  const e = 340,
    n = 170,
    s = 38,
    i = 16,
    l = 16,
    r = 26,
    c = t.map(j => j.e);
  let p = Math.floor((Math.min(...c) * 0.96) / 5) * 5,
    d = Math.ceil((Math.max(...c) * 1.03) / 5) * 5;
  d - p < 10 && (d = p + 10);
  const u = j => s + (j * (e - s - i)) / (t.length - 1),
    h = j => l + ((d - j) * (n - l - r)) / (d - p),
    m = t.map((j, N) => (N ? "L" : "M") + u(N).toFixed(1) + " " + h(j.e).toFixed(1)).join(" "),
    f = m + " L" + u(t.length - 1).toFixed(1) + " " + (n - r) + " L" + s + " " + (n - r) + " Z",
    b = (p + d) / 2;
  let v = "";
  for (const j of [p, b, d])
    v +=
      '<line class="grid" x1="' +
      s +
      '" x2="' +
      (e - i) +
      '" y1="' +
      h(j) +
      '" y2="' +
      h(j) +
      '"/><text class="lbl" x="' +
      (s - 6) +
      '" y="' +
      (h(j) + 3.5) +
      '" text-anchor="end">' +
      at(Math.round(j)) +
      "</text>";
  const x = t.length - 1,
    M = u(x),
    _ = h(t[x].e);
  return (
    '<div class="chart"><svg viewBox="0 0 ' +
    e +
    " " +
    n +
    a('" role="img" aria-label="Расчётный разовый максимум по тренировкам">') +
    v +
    '<defs><filter id="xgf" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.6"/></filter></defs><path class="ar" d="' +
    f +
    '"/><path class="ln" d="' +
    m +
    '"/>' +
    t
      .map((j, N) => {
        const X = XtR(c, N);
        return (
          (X ? '<circle class="xg" filter="url(#xgf)" cx="' + u(N) + '" cy="' + h(j.e) + '" r="8.5"/>' : "") +
          '<circle class="' +
          (X ? "xd" : "dot") +
          '" cx="' +
          u(N) +
          '" cy="' +
          h(j.e) +
          '" r="' +
          (N === x ? 4.5 : X ? 3.4 : 2.5) +
          '"/>'
        );
      })
      .join("") +
    '<text class="val" x="' +
    Math.min(M, e - i) +
    '" y="' +
    Math.max(_ - 10, 11) +
    '" text-anchor="end">' +
    at(Math.round(t[x].e)) +
    '</text><text class="lbl" x="' +
    s +
    '" y="' +
    (n - 8) +
    '">' +
    R(t[0].d) +
    '</text><text class="lbl" x="' +
    (e - i) +
    '" y="' +
    (n - 8) +
    '" text-anchor="end">' +
    R(t[x].d) +
    "</text>" +
    a('</svg><div class="cap">Расчётный 1ПМ (формула Эпли) по лучшему подходу каждой тренировки, ') +
    Z() +
    "</div></div>"
  );
}
/* client views show only the client: no switch to the coach's own data here (the bottom tabs open your own sections) */ function Ci(
  t,
  e,
  n,
  s,
) {
  return '<div class="whobar"><button class="link" data-a="clcard" data-x="' + y(t) + '">‹ ' + y(t) + " · " + e + "</button></div>";
}
function Lp() {
  rt || Gn().then(() => A());
  const t = Bp();
  o.pwho && !t.some(l => I(l, o.pwho)) && (o.pwho = "");
  const e = o.pwho || "";
  e && yn(e) && !Pe[e.toLowerCase()] && ((Pe[e.toLowerCase()] = { snap: null, ts: 0 }), Hs(e, !0).then(() => A()));
  const n = e ? Ci(e, a("Прогресс"), "pwho", "") : "",
    s =
      '<div class="hseg ptabs">' +
      [
        ["ex", a("Упражнения")],
        ["gr", a("Графики")],
        ["meas", Q === "en" ? "Measures" : a("Замеры")],
        ["an", a("Анализ")],
      ]
        .map(
          ([l, r]) => '<button data-a="ptab" data-x="' + l + '" aria-pressed="' + ((o.ptab || "ex") === l) + '"><b>' + r + "</b></button>",
        )
        .join("") +
      "</div>",
    i = cs() + n + s;
  o._csx = 1;
  try {
    return o.ptab === "meas"
      ? ((o.mwho = e || null),
        e && rt && !rt[e]
          ? i +
            '<div class="gcard"><span class="gt">📏 ' +
            a("Замеры тела") +
            '</span><p class="gnote" style="font-size:14px;margin-top:8px">' +
            y(e) +
            a(" — замеров пока нет. Отправьте запрос кнопкой ниже или внесите замеры сами.") +
            '</p><button class="btn primary wide" style="margin-top:10px" data-a="mcadd" data-x="' +
            y(e) +
            '">+ ' +
            a("Внести замеры и вес клиента") +
            "</button>" +
            ai(e, "btn wide", "margin-top:8px") +
            "</div>"
          : i + x0())
      : o.ptab === "gr"
        ? (yt || Os().then(() => A()), i + Ip())
        : o.ptab === "an"
          ? (yt || Os().then(() => A()), i + Hh(e))
          : i + (e ? $p() : zp());
  } finally {
    o._csx = 0;
  }
}
const Eo = [
  ["1m", "4 нед.", 28],
  ["3m", "3 мес.", 91],
  ["6m", "6 мес.", 182],
  ["1y", "1 год", 365],
];
function Op() {
  const t = Eo.find(e => e[0] === (o.gper || "3m")) || Eo[1];
  return Date.now() - t[2] * 864e5;
}
function Cr() {
  const t = new Map();
  for (const e of o.hist) e.bw > 0 && t.set(q(new Date(e.s)), e.bw);
  try {
    const b = aa("bw");
    for (const e of yt || []) e[b] > 0 && t.set(e[0], e[b]);
  } catch {}
  return [...t.entries()].map(([e, n]) => ({ t: z(e).getTime(), v: n })).sort((e, n) => e.t - n.t);
}
function Lr(t, e) {
  e = e || {};
  const n = 340,
    s = e.h || 170,
    i = 40,
    l = 14,
    r = 18,
    c = 26;
  if (t.length < 2) return '<div class="cap">' + (e.empty || a("Нужно минимум 2 точки, чтобы построить график.")) + "</div>";
  const p = t.map(S => S.v),
    d = t[0].t,
    u = t[t.length - 1].t || d + 1,
    h = e.step || 1;
  let m = Math.min(...p),
    f = Math.max(...p),
    b = Math.max((f - m) * 0.15, h * 2);
  ((m = Math.floor((m - b) / h) * h), (f = Math.ceil((f + b) / h) * h));
  (e.lo != null && (m = e.lo), e.hi != null && (f = e.hi));
  const v = S => i + (u === d ? 0 : (S - d) / (u - d)) * (n - i - l),
    x = S => r + ((f - S) * (s - r - c)) / (f - m || 1),
    M = "g" + Math.random().toString(36).slice(2, 7),
    _ = t.map((S, L) => (L ? "L" : "M") + v(S.t).toFixed(1) + " " + x(S.v).toFixed(1)).join(" "),
    j = _ + " L" + v(t[t.length - 1].t).toFixed(1) + " " + (s - c) + " L" + v(d).toFixed(1) + " " + (s - c) + " Z";
  let N = "";
  for (const S of [m, Math.round((m + f) / 2 / h) * h, f])
    N +=
      '<line class="grid" x1="' +
      i +
      '" x2="' +
      (n - l) +
      '" y1="' +
      x(S).toFixed(1) +
      '" y2="' +
      x(S).toFixed(1) +
      '"/><text class="lbl" x="' +
      (i - 6) +
      '" y="' +
      (x(S) + 3.5).toFixed(1) +
      '" text-anchor="end">' +
      at(Math.round(S * 10) / 10) +
      "</text>";
  const U = t[t.length - 1],
    D = t.reduce((S, L) => (L.v > S.v ? L : S), t[0]);
  return (
    '<svg viewBox="0 0 ' +
    n +
    " " +
    s +
    '" role="img" aria-label="' +
    y(e.aria || "") +
    '"><defs><linearGradient id="' +
    M +
    '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>' +
    N +
    '<path d="' +
    j +
    '" fill="url(#' +
    M +
    ')"/><path class="ln" d="' +
    _ +
    '"/>' +
    (t.length <= 40
      ? t.map(S => '<circle class="dot" cx="' + v(S.t).toFixed(1) + '" cy="' + x(S.v).toFixed(1) + '" r="2.4"/>').join("")
      : "") +
    (e.best && D !== U
      ? '<circle cx="' +
        v(D.t).toFixed(1) +
        '" cy="' +
        x(D.v).toFixed(1) +
        '" r="4" fill="none" stroke="var(--accent)" stroke-width="1.6"/>'
      : "") +
    '<circle cx="' +
    v(U.t).toFixed(1) +
    '" cy="' +
    x(U.v).toFixed(1) +
    '" r="7" fill="var(--accent)" opacity=".25"/><circle cx="' +
    v(U.t).toFixed(1) +
    '" cy="' +
    x(U.v).toFixed(1) +
    '" r="4.2" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/><text class="val" x="' +
    Math.min(v(U.t), n - l).toFixed(1) +
    '" y="' +
    Math.max(x(U.v) - 11, 12).toFixed(1) +
    '" text-anchor="end">' +
    at(Math.round(U.v * 10) / 10) +
    '</text><text class="lbl" x="' +
    i +
    '" y="' +
    (s - 8) +
    '">' +
    R(d) +
    '</text><text class="lbl" x="' +
    (n - l) +
    '" y="' +
    (s - 8) +
    '" text-anchor="end">' +
    R(u) +
    "</text></svg>"
  );
}
const jp = [
  ["calf", /носк|литк|икр|calf/],
  ["abs", /прес|пресс|скруч|crunch|планк|plank|ab wheel|підйом(и)? ніг|подъ[её]м(ы)? ног|leg raise|\bкор\b|core/],
  ["glute", /сідн|ягод|glute|hip thrust|міст|мост|відвед|отвед|abduct|kickback|зашаг|step-?up|розведен[ня]* ніг|разведени[ея] ног/],
  [
    "ham",
    /гуд.?морн|good.?morning|румун|румын|romanian|rdl|станов|deadlift|згинання ніг|сгибани[ея] ног|leg curl|гіперекст|гиперэкст|hyperext|біцепс стегна|бицепс бедра|hamstring/,
  ],
  [
    "quad",
    /стульчик|стільчик|wall sit|присід|присед|squat|жим ногами|leg press|розгинання ніг|разгибани[ея] ног|leg ext|випад|выпад|lunge|гакк|hack|болгар|bulgarian|квадр|зведення ніг|приведення ніг|сведени[ея] ног|adduct/,
  ],
  ["tri", /трицепс|tricep|розгинання рук|разгибани[ея] рук|французьк|французск|skull|pushdown|з-за голови|из-за головы/],
  ["bi", /біцепс|бицепс|згинання рук|сгибани[ея] рук|curl|молот|hammer/],
  ["sh", /face pull|до обличчя|к лицу|підборідд|подбородк|upright/],
  ["chest", /жим (в|у) тренаж[её]р[еі] сид|chest press/],
  ["back", /тяга|row|pull|підтяг|подтяг|pulldown|гравітрон|гравитрон|пуловер/],
  [
    "sh",
    /стоя|сидя|сидяч|на плечі|на плечи|плечима|плечами|overhead|military|shoulder|мах|raise|дельт|delt|face pull|до обличчя|к лицу|задн/,
  ],
  [
    "chest",
    /груд|chest|bench|леж|лёж|похил|наклонн|incline|зведення рук|сведени[ея] рук|fly|кросовер|кроссовер|бабочк|метелик|пек.?дек|pec.?deck|віджим|отжим|push-?up|бруси|брусья|dips/,
  ],
  ["back", /тяга|row|pull|підтяг|подтяг|pulldown|\blat\b|спин|back|шраг|shrug|гравітрон|гравитрон/],
];
function Oe(t) {
  const e = String(t || "").toLowerCase();
  if (ce(e)) return null;
  for (const [n, s] of jp) if (s.test(e)) return n;
  return "other";
}
const ua = t => (t === "other" ? a("Другое") : Cn[t][0][bn[Q] ?? 0]);
function Li(t, e, n, s, i, l, rp) {
  const r = Oe(e);
  if (!r || !(n > 0)) return;
  const c = (t[r] = t[r] || { n: 0, t: 0, is: 0, ic: 0, r: 0 });
  ((c.n += n), (c.t += s || 0), (c.is += i || 0), (c.ic += l || 0), (c.r = (c.r || 0) + (rp || 0)));
}
const Pp = t => (t > 0 ? (t >= 1e4 ? at(Math.round(t / 100) / 10) + " " + a("т") : at(Math.round(t))) : "—"),
  re = (() => {
    let t = {};
    try {
      t = JSON.parse(localStorage.getItem("tb_mgcfg") || "{}") || {};
    } catch {}
    return { off: Array.isArray(t.off) ? t.off : [], cols: Object.assign({ n: 1, t: 1, i: 1 }, t.cols || {}) };
  })(),
  Oi = () => {
    try {
      localStorage.setItem("tb_mgcfg", JSON.stringify(re));
    } catch {}
  };
function Or(t) {
  const e = new Map();
  for (const n of t)
    for (const s of n.sets)
      if (s.w > 0) {
        const i = tn(s.w, s.r),
          l = String(s.n).toLowerCase();
        i > (e.get(l) || 0) && e.set(l, i);
      }
  return n => e.get(String(n || "").toLowerCase()) || 0;
}
const ji = (t, e, n) => {
  const s = t(e);
  return n > 0 && s > 0 ? Math.min(1.2, n / s) : null;
};
function Fp() {
  if (!o.mgcfgOpen) return "";
  const t = (e, n, s, i) => '<button data-a="' + e + '" data-x="' + n + '" aria-pressed="' + s + '">' + i + "</button>";
  return (
    '<div class="mgcfg"><span class="glbl" style="margin:0">' +
    a("Показывать") +
    '</span><div class="cdchips">' +
    t("mgcol", "n", !!re.cols.n, a("Подходы")) +
    t("mgcol", "t", !!re.cols.t, a("Повторы")) +
    t("mgcol", "i", !!re.cols.i, a("Интенсивность")) +
    "</div>" +
    (re.off.length
      ? '<span class="glbl" style="margin:8px 0 0">' +
        a("Добавить мышечную группу") +
        '</span><div class="mgchips">' +
        re.off.map(e => '<button data-a="mgmus" data-x="' + e + '"><i>＋</i>' + y(ua(e)) + "</button>").join("") +
        "</div>" +
        (re.off.length > 1 ? '<button class="mgall" data-a="mgallon" style="align-self:flex-start">' + a("Вернуть все") + "</button>" : "")
      : '<span class="gnote" style="margin:6px 0 0">' + a("Убрать мышцу из таблицы — нажмите «×» в её строке.") + "</span>") +
    "</div>"
  );
}
function Pi(t, e) {
  e = e || !o.mgcfgOpen;
  if (((t = t.filter(l => !re.off.includes(l.g))), !t.length))
    return '<p class="gnote">' + a("Все мышцы скрыты — верните нужные в «Настроить».") + "</p>";
  const n = [
      ["n", a("подходов"), l => "<b>" + at(Math.round(l.n * 10) / 10) + "</b>"],
      ["t", a("повторений"), l => (l.n && l.r ? at(Math.round(l.r / l.n)) : "—")],
      ["i", a("интенс., %1ПМ"), l => (l.i != null ? Math.round(l.i) + "%" : "—")],
    ].filter(l => re.cols[l[0]]),
    s =
      "grid-template-columns:minmax(0,1fr)" +
      n.map(l => (l[0] === "t" ? " 64px" : l[0] === "i" ? " 46px" : " 50px")).join("") +
      (e ? "" : " 24px"),
    i = Math.max(1, ...t.map(l => l.n));
  return (
    '<div class="mgr mghd" style="' +
    s +
    '"><span class="mgn"></span>' +
    n.map(l => '<span class="mgc">' + l[1] + "</span>").join("") +
    (e ? "" : "<span></span>") +
    "</div>" +
    t
      .sort((l, r) => r.n - l.n || r.t - l.t)
      .map(
        l =>
          '<div class="mgr" style="' +
          s +
          '"><span class="mgn"><span>' +
          y(ua(l.g)) +
          '</span><span class="mgb"><i class="bar" style="width:' +
          Math.min(100, (l.n / i) * 100) +
          '%"></i></span></span>' +
          n.map(r => '<span class="mgc">' + r[2](l) + "</span>").join("") +
          (e
            ? ""
            : '<button class="mgx" data-a="mgmus" data-x="' +
              l.g +
              '" title="' +
              a("Удалить мышечную группу") +
              '" aria-label="' +
              a("Удалить мышечную группу") +
              " " +
              y(ua(l.g)) +
              '">×</button>') +
          "</div>",
      )
      .join("")
  );
}
const Ra = t => {
  const e = new Date(t);
  return (e.setHours(0, 0, 0, 0), dt(e, -((e.getDay() + 6) % 7)).getTime());
};
function Rp(t, e) {
  const n = {};
  for (const s of t) {
    const i = Ra(z(s.date)),
      l = (n[i] = n[i] || {});
    for (const r of s.items || []) {
      const c = o.ex[r.x] || r.name,
        p = (r.s || []).filter(h => !h[2]);
      let d = 0,
        u = 0;
      (p.forEach(h => {
        const m = ji(e, c, +h[0] || 0);
        m != null && ((d += m), u++);
      }),
        Li(
          l,
          c,
          p.length,
          p.reduce((h, m) => h + (+m[0] || 0) * (+m[1] || 0), 0),
          d,
          u,
          p.reduce((h, m) => h + (+m[1] || 0), 0),
        ));
    }
  }
  return n;
}
const Ho = t => Object.keys(t).map(e => ({ g: e, n: t[e].n, t: t[e].t, r: t[e].r || 0, i: t[e].ic ? (t[e].is / t[e].ic) * 100 : null }));
function Dp(t, e) {
  const n = o.mgsrc || "plan",
    s = Ra(Date.now()),
    i = To(),
    l = Or(i),
    r =
      '<div class="seg" style="grid-template-columns:1fr 1fr;margin:0 0 10px">' +
      [
        ["plan", a("По программе")],
        ["done", a("Выполнено")],
      ]
        .map(([u, h]) => '<button data-a="mgsrc" data-x="' + u + '" aria-pressed="' + (n === u) + '"><b>' + h + "</b></button>")
        .join("") +
      "</div>";
  let c = "",
    p = "",
    d = "";
  if (n === "plan") {
    const u = o.plans.filter(f => (o.pwho ? I(f.who, o.pwho) : !f.who) && !f.done && f.date && z(f.date).getTime() >= s),
      h = Rp(u, l),
      m = Object.keys(h)
        .map(Number)
        .sort((f, b) => f - b);
    if (!m.length)
      c =
        '<p class="gnote">' +
        (o.pwho
          ? a("У клиента нет запланированных тренировок. Составьте ему программу — и здесь появятся рабочие подходы по мышцам.")
          : a("Нет запланированных тренировок. Составьте программу — и здесь появятся рабочие подходы по мышцам.")) +
        '</p><button class="link" data-a="' +
        (o.pwho ? "clqtrain" : "genopen") +
        '"' +
        (o.pwho ? ' data-x="' + y(o.pwho) + '"' : "") +
        ">✨ " +
        a("Составить программу") +
        "</button>";
    else {
      const f = j => Object.values(h[j]).reduce((N, U) => N + U.n, 0),
        b = m.length > 1 && m[0] === s && f(m[0]) < f(m[1]) ? m.slice(1) : m;
      let v = o.mgw != null ? o.mgw : m.indexOf(b[0]);
      ((v = Math.max(0, Math.min(m.length - 1, v))), (o.mgw = v));
      const x = m[v],
        M = new Date(x),
        _ = dt(M, 6);
      ((p =
        '<span class="mgnav"><button data-a="mgw" data-x="-1"' +
        (v === 0 ? " disabled" : "") +
        ">‹</button><b>" +
        (x === s
          ? a("эта неделя")
          : M.getDate() + (M.getMonth() !== _.getMonth() ? " " + ie[M.getMonth()] : "") + "–" + _.getDate() + " " + ie[_.getMonth()]) +
        '</b><button data-a="mgw" data-x="1"' +
        (v === m.length - 1 ? " disabled" : "") +
        ">›</button></span><span>" +
        a("неделя ") +
        (v + 1) +
        " " +
        a("из ") +
        m.length +
        "</span>"),
        (c = Pi(Ho(h[x]))),
        (d =
          a("Только рабочие подходы.") +
          (re.cols.t ? " " + a("Повторений — среднее число повторений в рабочем подходе.") : "") +
          (re.cols.i ? " " + a("Интенсивность = % от лучшего 1ПМ.") : "") +
          (Ho(h[x]).some(j => !(j.t > 0)) ? " " + a("«—» — вес не указан.") : "")));
    }
  } else {
    const u = {};
    for (const m of i)
      if (!(m.t < t))
        for (const f of m.sets) {
          const b = ji(l, f.n, f.w);
          Li(u, f.n, 1, f.w * f.r, b || 0, b != null ? 1 : 0, +f.r || 0);
        }
    const h = Math.max(1, e);
    ((p = "<span>" + a("в среднем за неделю") + " · " + a("недель: ") + h + "</span>"),
      (c = Object.keys(u).length
        ? Pi(Ho(u).map(m => ({ g: m.g, n: m.n / h, t: m.t / h, r: m.r / h, i: m.i })))
        : '<p class="gnote">' + a("За этот период тренировок нет.") + "</p>"),
      Object.keys(u).length &&
        (d =
          a("Среднее в неделю по выполненным тренировкам, только рабочие подходы.") +
          (re.cols.t ? " " + a("Повторений — среднее число повторений в рабочем подходе.") : "") +
          (re.cols.i ? " " + a("Интенсивность = % от лучшего 1ПМ.") : "")));
  }
  return (
    '<div class="mgs"><div class="mgs-h"><b>' +
    a("Объём нагрузки на мышцы в неделю") +
    '</b><button class="mgcfgb' +
    (o.mgcfgOpen ? " on" : "") +
    '" data-a="mgcfg">' +
    (o.mgcfgOpen ? "✓ " + a("Готово") : "⚙️ " + a("Настроить")) +
    "</button></div>" +
    Fp() +
    r +
    (p ? '<div class="mgs-sub">' + p + "</div>" : "") +
    c +
    (d ? '<p class="gnote" style="margin-top:6px">' + d + "</p>" : "") +
    "</div>"
  );
}
function Bp() {
  return We();
}
const NMW = [
  [/^(сгиб|згин)/, "сгиб"],
  [/^(разгиб|розгин)/, "разгиб"],
  [/^(свед|звед)/, "свед"],
  [/^(развед|розвед)/, "развед"],
  [/^(отвед|видвед)/, "отвед"],
  [/^(ниг|ног|нога|ноги)$/, "ног"],
  [/^(рук|руки|руку)$/, "рук"],
  [/^леж/, "леж"],
  [/^сид/, "сид"],
  [/^стоя/, "стоя"],
  [/^(присед|присид)/, "присед"],
  [/^(ягодич|сиднич)/, "ягод"],
  [/^(мост|мист)$/, "мост"],
  [/^(румын|румун|румин)/, "румын"],
  [/^(прес|пресс)$/, "пресс"],
  [/^(гиперэ|гипере)/, "гиперэкст"],
  [/^(наклон|нахил)/, "наклон"],
  [/^(похил|наклонн)/, "наклон"],
  [/^(скам|лав)/, "лав"],
  [/^(груд)/, "груд"],
  [/^(плеч)/, "плеч"],
  [/^(гантел)/, "гантел"],
  [/^(штанг)/, "штанг"],
  [/^(задн)/, "задн"],
  [/^(верхн)/, "верхн"],
  [/^(нижн)/, "нижн"],
  [/^(блок)/, "блок"],
  [/^(кросов|кроссов)/, "кроссов"],
  [/^(бабоч|метел)/, "бабоч"],
  [/^(икр|ікр)/, "икр"],
  [/^(подъем|пидйом|пидъем)/, "подъем"],
  [/^(эллип|елип|элип)/, "эллип"],
  [/^(дорож|дориж)/, "дорож"],
  [/^(подтяг|пидтяг)/, "подтяг"],
  [/^(отжим|видтиск|виджим)/, "отжим"],
  [/^(молот)/, "молот"],
  [/^(выпад|випад)/, "выпад"],
  [/^(тренаж)/, "тренаж"],
  [/^(смит|сміт)/, "смит"],
  [/^(сторон)/, "сторон"],
  [/^(вертик)/, "вертик"],
  [/^(горизонт)/, "горизонт"],
  [/^(узк|вузьк)/, "узк"],
  [/^(широк)/, "широк"],
  [/^(прям)/, "прям"],
  [/^(обратн|зворотн)/, "обратн"],
  [/^(хват)/, "хват"],
];
const NMS0 = new Set([
  "в",
  "у",
  "на",
  "з",
  "с",
  "со",
  "із",
  "зі",
  "и",
  "і",
  "й",
  "та",
  "до",
  "для",
  "по",
  "за",
  "під",
  "под",
  "над",
  "от",
  "від",
  "вид",
  "через",
  "из",
]);
function NmK(n) {
  let s = String(n || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[ʼ’`´']/g, "")
    .replace(/[.,;:!]+$/, "");
  s = s
    .replace(/і/g, "и")
    .replace(/ї/g, "и")
    .replace(/є/g, "е")
    .replace(/ґ/g, "г")
    .replace(/ы/g, "и")
    .replace(/э/g, "е")
    .replace(/[ьъ]/g, "")
    .replace(/[()«»"*]/g, " ")
    .replace(/[-–—]/g, " ");
  return s
    .split(/\s+/)
    .filter(w => w && !NMS0.has(w))
    .map(w => {
      for (const [r, v] of NMW) if (r.test(w)) return v;
      return w.length > 5 ? w.slice(0, 5) : w;
    })
    .join(" ");
}
const NmL = n => (/[іїєґ]/i.test(n) ? (Q === "uk" ? 0.5 : 0) : /[ыэъё]/i.test(n) ? (Q === "ru" ? 0.5 : 0) : 0);
function NmC(L) {
  const C = {};
  L.forEach(w =>
    w.sets.forEach(x => {
      const k = NmK(x.n);
      (C[k] = C[k] || {})[x.n] = (C[k][x.n] || 0) + 1;
    }),
  );
  const B = {};
  for (const k in C) {
    const e = Object.entries(C[k]);
    B[k] = e.length > 1 ? e.sort((a, b) => b[1] + NmL(b[0]) - a[1] - NmL(a[0]))[0][0] : null;
  }
  L.forEach(w =>
    w.sets.forEach(x => {
      const b = B[NmK(x.n)];
      b && (x.n = b);
    }),
  );
  return L;
}
function To() {
  return NmC(To0());
}
function To0() {
  const t = o.pwho || "";
  if (!t)
    return o.hist.map(n => ({
      t: n.s,
      bw: n.bw,
      sets: n.sets.filter(s => !s[3]).map(s => ({ n: o.ex[s[0]] || "?", w: nn(o.ex[s[0]], s[1], n.bw), r: +s[2] || 0 })),
    }));
  const e = me(t);
  if (e && e.h) {
    const n = new Set(e.h.map(s => s[0]));
    return e.h
      .map((s, x) => {
        const F = CfxS(t, s);
        return {
          t: z(s[0]).getTime() + 432e5,
          k: "s:" + x,
          fx: F.fx,
          bw: s[3],
          sets: F.e.flatMap(([i, l]) => l.map(([r, c]) => ({ n: AlN(t, i), w: nn(i, r, s[3], !0), r: +c || 0 }))),
        };
      })
      .concat(
        o.reps
          .filter(s => I(Qt(s), t) && !n.has(s.d))
          .map(s => ({
            t: z(s.d).getTime() + 432e5,
            k: "r:" + s.id,
            sets: (s.e || []).flatMap(([i, l]) => (l || []).map(([r, c]) => ({ n: AlN(t, i), w: nn(i, r, s.bw, !0), r: +c || 0 }))),
          })),
      )
      .sort((s, i) => i.t - s.t);
  }
  return o.reps
    .filter(n => I(Qt(n), t))
    .map(n => ({
      t: z(n.d).getTime() + 432e5,
      k: "r:" + n.id,
      sets: (n.e || []).flatMap(([s, i]) => (i || []).map(([l, r]) => ({ n: AlN(t, s), w: nn(s, l, n.bw, !0), r: +r || 0 }))),
    }))
    .sort((n, s) => s.t - n.t);
}
const Ws = t => t.sets.reduce((e, n) => e + n.w * n.r, 0);
function jr() {
  const t = o.pwho || "";
  if (!t) return Cr();
  const e = rt && rt[t],
    n = me(t),
    s = aa("bw");
  if (n && n.bw && n.bw.length) {
    const i = new Map(n.bw.map(([l, r]) => [l, r]));
    if (Array.isArray(e)) for (const l of e) l[s] > 0 && i.set(l[0], l[s]);
    return [...i.entries()].map(([l, r]) => ({ t: z(l).getTime(), v: r })).sort((l, r) => l.t - r.t);
  }
  return Array.isArray(e)
    ? e
        .filter(i => i[s] > 0)
        .map(i => ({ t: z(i[0]).getTime(), v: i[s] }))
        .sort((i, l) => i.t - l.t)
    : [];
}
function Fi(t) {
  try {
    if (!t) {
      const s = JSON.parse(localStorage.getItem("tb_food") || "{}");
      return s.goal ? s.goal : JSON.parse(localStorage.getItem("tb_gen") || "{}").goal || "";
    }
    const e = ((o.mp && o.mp.list) || []).find(s => I(s.who, t));
    if (e) {
      const s = JSON.parse(localStorage.getItem("tb_food_" + e.id) || "{}");
      if (s.goal) return s.goal;
    }
    const n = typeof me == "function" && me(t);
    if (n && n.g) return n.g;
  } catch {}
  return "";
}
function Np(t, e) {
  const n = Date.now(),
    s = t.filter(N => N.t >= n - 35 * 864e5);
  if (s.length < 2 || s[s.length - 1].t - s[0].t < 10 * 864e5) return "";
  const i = s[0].t,
    l = s.length,
    r = s.reduce((N, U) => N + (U.t - i), 0) / l,
    c = s.reduce((N, U) => N + U.v, 0) / l;
  let p = 0,
    d = 0;
  for (const N of s) ((p += (N.t - i - r) * (N.v - c)), (d += (N.t - i - r) ** 2));
  if (!d) return "";
  const u = (p / d) * 7 * 864e5,
    h = s[l - 1].v,
    m = (u / h) * 100,
    f = Fi(e),
    b = f === "dry" ? "loss" : f,
    v = t.length && n - t[0].t < 17 * 864e5,
    x = N => (N > 0 ? "+" : "") + at(Math.round(BwR(N) * 100) / 100),
    M = Math.abs(Math.round(m * 100) / 100);
  let _ = "",
    j = "";
  return (
    b === "loss"
      ? m > 0.1
        ? ((_ = a("вес растёт — проверьте калории и меню дня")), (j = "bad"))
        : -m > 1 && !v
          ? ((_ = a("быстрее безопасного: риск потерять мышцы — добавьте 100–200 ккал")), (j = "bad"))
          : -m > 1
            ? ((_ = a("первые недели: быстрый темп за счёт воды — это нормально")), (j = "ok"))
            : -m >= 0.45
              ? ((_ = a("безопасный темп ✅")), (j = "ok"))
              : ((_ = a("медленнее нормы — можно убрать 100–200 ккал или добавить шагов")), (j = "warn"))
      : b === "mass"
        ? m < -0.1
          ? ((_ = a("вес снижается — добавьте калорий")), (j = "bad"))
          : m > 1
            ? ((_ = a("слишком быстро: излишек уходит в жир — уберите 150–250 ккал")), (j = "bad"))
            : m > 0.55
              ? ((_ = a("быстрее нормы — часть набора уйдёт в жир; новичкам в первые месяцы допустимо")), (j = "warn"))
              : m >= 0.2
                ? ((_ = a("здоровый темп набора ✅")), (j = "ok"))
                : ((_ = a("медленнее нормы — добавьте 100–200 ккал и повышайте рабочие веса")), (j = "warn"))
        : b === "keep" &&
          ((_ = Math.abs(m) <= 0.3 ? a("вес стабилен ✅") : a("вес уходит от поддержания — скорректируйте калории")),
          (j = Math.abs(m) <= 0.3 ? "ok" : "warn")),
    '<p class="gpace ' +
      j +
      '">' +
      a("Темп") +
      ": <b>" +
      x(u) +
      " " +
      Z() +
      a(" в неделю") +
      "</b> (" +
      (m < 0 ? "−" : "+") +
      at(M) +
      " %)" +
      (_ ? " · " + _ : "") +
      (b
        ? ""
        : "<br><small>" +
          a("Норма: похудение 0,5–1 % веса в неделю, набор 0,25–0,5 % (Iraki 2019). Укажите цель в «Питании» — Million оценит темп.") +
          "</small>") +
      "</p>"
  );
}
function Ip() {
  const t = Op(),
    e = Eo.some(S => S[0] === o.gper) ? o.gper : "3m",
    n = o.pwho || "",
    s = To();
  let i =
    cs() +
    '<div class="seg gperseg" style="grid-template-columns:repeat(4,1fr);margin-bottom:10px">' +
    Eo.map(([S, L]) => '<button data-a="gper" data-x="' + S + '" aria-pressed="' + (e === S) + '"><b>' + a(L) + "</b></button>").join("") +
    "</div>@@GCH@@";
  const l = jr(),
    r = l.filter(S => S.t >= t),
    c = r.length >= 2 ? r : l.slice(-2),
    p = c[0],
    d = c[c.length - 1],
    u = p && d ? Math.round(BwR(d.v - p.v) * 10) / 10 : 0;
  i +=
    '<div class="gcard" data-g="bw"><div class="gh"><div><span class="gt">⚖️ ' +
    a("Вес тела") +
    "</span>" +
    (d ? '<b class="gbig">' + at(Math.round(BwR(d.v) * 10) / 10) + " <small>" + Z() + "</small></b>" : "") +
    "</div>" +
    (c.length >= 2
      ? '<span class="mdelta ' +
        Mdc("bw", u, o.pwho) +
        '">' +
        (u > 0 ? "+" : "") +
        On(u) +
        " " +
        Z() +
        (u > 0 ? " ↑" : u < 0 ? " ↓" : "") +
        "</span>"
      : "") +
    '</div><div class="chart">' +
    Lr(
      c.map(S => ({ t: S.t, v: BwR(S.v) })),
      {
        h: 130,
        step: 0.5,
        aria: a("Вес тела"),
        empty: a(
          n
            ? "От клиента пока нет веса. Отправьте запрос в «Замерах тела» или внесите вес сами."
            : "Добавьте вес хотя бы дважды — в «Замерах тела» или на главном экране перед тренировкой.",
        ),
      },
    ) +
    "</div>" +
    (c.length >= 2
      ? '<p class="gnote">' +
        a("С ") +
        R(p.t) +
        ": " +
        at(Math.round(BwR(p.v) * 10) / 10) +
        " → " +
        at(Math.round(BwR(d.v) * 10) / 10) +
        " " +
        Z() +
        " · " +
        a("записей: ") +
        c.length +
        "</p>"
      : "") +
    Np(l, n) +
    (n ? "" : '<button class="link" data-a="gbwadd" style="margin-top:2px">+ ' + a("Записать вес") + "</button>") +
    "</div>";
  const h = s.filter(S => S.t >= t),
    m = S => {
      const L = new Date(S);
      return (L.setHours(0, 0, 0, 0), dt(L, -((L.getDay() + 6) % 7)).getTime());
    },
    f = h.length ? m(Math.min(...h.map(S => S.t))) : m(Date.now()),
    b = Math.min(60, Math.round((m(Date.now()) - f) / 6048e5) + 1);
  let v = Array.from({ length: b }, (S, L) => {
    const J = f + L * 6048e5;
    return { t: J, v: 0, n: 0, l: new Date(J).getDate() + "." + String(new Date(J).getMonth() + 1).padStart(2, "0") };
  });
  for (const S of h) {
    const L = Math.round((m(S.t) - f) / 6048e5);
    v[L] && ((v[L].v += bt(Ws(S))), v[L].n++);
  }
  if (v.length > 16) {
    const S = new Map();
    for (const L of v) {
      const J = new Date(L.t),
        $ = J.getFullYear() * 12 + J.getMonth();
      S.has($) || S.set($, { v: 0, n: 0, l: ie[J.getMonth()] });
      const it = S.get($);
      ((it.v += L.v), (it.n += L.n));
    }
    v = [...S.values()];
  }
  const x = h.reduce((S, L) => S + bt(Ws(L)), 0),
    M = b > 16,
    _ = s.filter(S => S.t >= Date.now() - 28 * 864e5).reduce((S, L) => S + Ws(L), 0),
    j = s.filter(S => S.t >= Date.now() - 56 * 864e5 && S.t < Date.now() - 28 * 864e5).reduce((S, L) => S + Ws(L), 0),
    N = j ? Math.round(((_ - j) / j) * 100) : null;
  i += '<div class="gcard mgonly" data-g="vol">' + Dp(t, b) + "</div>";
  {
    n ? WL || WLg().then(() => A()) : MWL || MWg().then(() => A());
    const WLl = n ? WLast(n) : LK() ? [] : MWL || [];
    WLl.length &&
      (i +=
        '<div class="gcard" data-g="well"><div class="gh"><div><span class="gt">❤️ ' +
        a("Оценка состояния") +
        '</span><b class="gbig">' +
        WF1(WIx(WLl.slice().sort((x, z) => (x.d < z.d ? 1 : -1))[0].a)) +
        ' <small>/10</small></b></div></div><div class="chart">' +
        WChart(WLl, 130) +
        '</div><button class="link" data-a="' +
        (n ? "clwell" : "mywell") +
        '" data-x="' +
        y(n) +
        '">' +
        a("Подробнее") +
        " ›</button></div>");
  }
  const U = new Map();
  for (const S of s) for (const L of S.sets) L.w > 0 && U.set(L.n, (U.get(L.n) || 0) + 1);
  const D = [...U.entries()]
    .sort((S, L) => L[1] - S[1])
    .slice(0, 8)
    .map(S => S[0]);
  if (D.length) {
    (o.gex == null || !D.includes(o.gex)) && (o.gex = D[0]);
    const S = [];
    for (const vt of [...s].reverse()) {
      if (vt.t < t) continue;
      const Ht = vt.sets.filter(P => P.n === o.gex && P.w > 0);
      Ht.length && S.push({ t: vt.t, v: bt(Math.max(...Ht.map(P => P.w))), e: bt(Math.max(...Ht.map(P => tn(P.w, P.r)))) });
    }
    const L = S[0],
      J = S[S.length - 1],
      $ = L && J ? Math.round((J.v - L.v) * 10) / 10 : 0,
      it = L && L.v ? Math.round(($ / L.v) * 100) : 0;
    i +=
      '<div class="gcard" data-g="str"><div class="gh"><div><span class="gt">🏋️ ' +
      a("Прогрессия рабочих весов") +
      "</span>" +
      (J ? '<b class="gbig">' + Nt(J.v) + " <small>" + Z() + "</small></b>" : "") +
      "</div>" +
      (S.length >= 2
        ? '<span class="mdelta ' +
          ($ > 0 ? "good" : $ < 0 ? "bad" : "") +
          '">' +
          ($ > 0 ? "+" : "") +
          On($) +
          " " +
          Z() +
          " (" +
          (it > 0 ? "+" : "") +
          it +
          "%)</span>"
        : "") +
      '</div><div class="pills" style="margin:4px 0 8px">' +
      D.map(
        vt => '<button class="pill" data-a="gex" data-x="' + y(vt) + '" aria-pressed="' + (vt === o.gex) + '">' + y(vt) + "</button>",
      ).join("") +
      '</div><div class="chart">' +
      Lr(S, {
        h: 130,
        step: 2.5,
        best: 1,
        aria: a("Максимальный рабочий вес"),
        empty: a("За этот период меньше 2 тренировок с этим упражнением."),
      }) +
      "</div>" +
      (S.length >= 2
        ? '<p class="gnote">' +
          a("Макс. рабочий вес за тренировку: ") +
          Nt(L.v) +
          " → " +
          Nt(J.v) +
          " " +
          Z() +
          " · ~1ПМ " +
          at(Math.round(J.e)) +
          " " +
          Z() +
          " · " +
          TrN(S.length) +
          "</p>"
        : "") +
      "</div>";
  } else
    i +=
      '<div class="gcard" data-g="str"><span class="gt">🏋️ ' +
      a("Прогрессия рабочих весов") +
      '</span><div class="chart"><div class="cap">' +
      a(n ? "Прогресс клиента появится после его первого отчёта о тренировке." : "Прогресс появится после первой завершённой тренировки.") +
      "</div></div></div>";
  {
    const sv = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>',
      K = [
        ["bw", sv("M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z"), a("Вес")],
        ["str", sv("M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"), a("Сила")],
        ["vol", sv("M3 20h18M6 20v-8M10.5 20V6M15 20v-10M19.5 20v-5"), a("Объём")],
        ["well", sv("M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"), a("Состояние")],
      ].filter(x => i.includes('data-g="' + x[0] + '"')),
      sel = K.some(x => x[0] === o.gch) ? o.gch : K[0][0],
      [h0, h1] = i.split("@@GCH@@");
    i =
      h0 +
      '<div class="gchips">' +
      K.map(
        ([k_, ic, lb]) =>
          '<button data-a="gch" data-x="' + k_ + '" aria-pressed="' + (k_ === sel) + '"><span>' + ic + "</span>" + lb + "</button>",
      ).join("") +
      '</div><div class="gpk" data-sel="' +
      sel +
      '">' +
      h1 +
      "</div>";
  }
  return i;
}
function $p() {
  const t = To(),
    e = new Map();
  for (const p of t) for (const d of p.sets) e.set(d.n, (e.get(d.n) || 0) + 1);
  if (!e.size) return '<div class="empty">' + a("Прогресс клиента появится после его первого отчёта о тренировке.") + "</div>";
  const n = [...e.entries()].sort((p, d) => d[1] - p[1]).map(p => p[0]);
  (o.gex == null || !e.has(o.gex)) && (o.gex = n[0]);
  const s = [];
  for (const p of [...t].reverse()) {
    const d = p.sets.filter(h => h.n === o.gex);
    if (!d.length) continue;
    let u = d[0];
    for (const h of d) tn(h.w, h.r) > tn(u.w, u.r) && (u = h);
    s.push({ d: p.t, k: p.k, fx: p.fx, best: [0, u.w, u.r], e: tn(u.w, u.r), n: d.length });
  }
  let i = 0,
    l = 0,
    r = 0;
  for (const p of s) ((l += p.n), (r = Math.max(r, p.e)), (i = Math.max(i, p.best[1])));
  let c =
    '<div class="pills">' +
    n
      .map(p => '<button class="pill" data-a="gex" data-x="' + y(p) + '" aria-pressed="' + (p === o.gex) + '">' + y(p) + "</button>")
      .join("") +
    '</div><div class="h2row"><h2>' +
    y(o.gex) +
    '</h2></div><div class="tiles"><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">Max</i><span class="num">' +
    Nt(i) +
    "</span><small>" +
    a("макс. вес, ") +
    Z() +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">1RM</i><span class="num">' +
    at(Math.round(bt(r))) +
    "</span><small>" +
    a("~1ПМ, ") +
    Z() +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">Sets</i><span class="num">' +
    l +
    "</span><small>" +
    a("рабочих подходов") +
    '</small></div></div><div style="margin-top:10px">' +
    _r(s.map(p => Object.assign({}, p, { e: bt(p.e) }))) +
    "</div><h2>" +
    a("По тренировкам") +
    '</h2><p class="muted pwkh">' +
    a("Нажмите на тренировку, чтобы исправить подходы.") +
    '</p><div class="rows">';
  for (const p of [...s].reverse().slice(0, 8))
    c +=
      '<div class="row" role="button" tabindex="0" data-a="pwk" data-x="' +
      y(p.k || "") +
      '"><span>' +
      R(p.d) +
      (p.fx ? ' <i class="pwkfx" title="' + a("Исправлено вами") + '">✎</i>' : "") +
      '</span><span class="muted">' +
      a("лучший ") +
      '<span class="num" style="color:var(--fg)">' +
      Nt(p.best[1]) +
      "×" +
      p.best[2] +
      '</span></span><span class="num">~1ПМ ' +
      at(Math.round(bt(p.e))) +
      " " +
      Z() +
      "</span></div>";
  return c + "</div>";
}
