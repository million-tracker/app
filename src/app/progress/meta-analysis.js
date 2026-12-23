async function TipS() {
  try {
    if (!Ot || !ht || !B || !B.initData || o.demo || !K.ready || K.err) return;
    let st = {};
    try {
      st = JSON.parse(localStorage.getItem("tb_tip") || "{}") || {};
    } catch {}
    st.h = st.h || {};
    const D = 864e5,
      N = Date.now(),
      sv = () => {
        try {
          localStorage.setItem("tb_tip", JSON.stringify(st));
        } catch {}
      },
      at19 = n => {
        const x = new Date();
        x.setHours(19, 0, 0, 0);
        x.setDate(x.getDate() + n);
        return x.getTime();
      };
    for (const k of Object.keys(st.h)) N - st.h[k] > 30 * D && delete st.h[k];
    const pv = st.p,
      sent = pv && pv.at <= N,
      day0 = N < at19(0) - 5 * 6e4 && !(sent && q(new Date(pv.at)) === q(new Date(N))) ? at19(0) : at19(1);
    let pay = null;
    if (!(K.tipOff || K.nm || st.off)) {
      const c = TipL(st.h);
      if (c) pay = { k: c.k, t: c.t, at: day0 };
      else if (o.hist.length) {
        const ls = Math.max(...o.hist.map(w => w.s)),
          k = "lp:" + q(new Date(ls));
        if (!(st.h[k] && st.h[k] <= N)) {
          const l0 = new Date(ls);
          l0.setHours(19, 0, 0, 0);
          const due = new Date(l0);
          due.setDate(due.getDate() + 3);
          const at2 = Math.max(due.getTime(), day0),
            n = Math.round((new Date(at2).setHours(0, 0, 0, 0) - new Date(ls).setHours(0, 0, 0, 0)) / D);
          if (n >= 3 && n <= 6) {
            const nx = (o.plans || []).find(x => !x.who && x.date === q(at2) && !x.done);
            pay = {
              k,
              at: at2,
              t:
                TipF("⏰ Уже {n} без тренировки. Даже короткая тренировка на 20–30 минут поможет сохранить привычку.", {
                  n: n + " " + TipPl(n, [a("день"), a("дня"), a("дней")]),
                }) + (nx && nx.name ? " " + TipF("Сегодня по плану: {p}.", { p: nx.name }) : ""),
            };
          }
        }
      }
    }
    if (pay) {
      if (pv && pv.t === pay.t && pv.at === pay.at) return;
      if (pv && pv.at > N && st.h[pv.k] === pv.at) delete st.h[pv.k];
      const r = await _t("/api/tip", { t: pay.t, at: Math.floor(pay.at / 1e3), l: Q });
      if (r && r.off) {
        r.nm ? (K.nm = 1) : (K.tipOff = !0);
        return;
      }
      if (!r || !r.ok) return;
      st.p = pay;
      st.h[pay.k] = pay.at;
      sv();
    } else if (pv && pv.at > N) {
      await _t("/api/tip", { cancel: 1 });
      st.h[pv.k] === pv.at && delete st.h[pv.k];
      st.p = null;
      sv();
    }
  } catch (e) {
    ErB(e);
  }
}
function Hl(t) {
  const e = Date.now(),
    n = 864e5,
    s = o.pwho;
  o.pwho = t || "";
  let i = [],
    l = [];
  try {
    ((i = To()), (l = jr()));
  } catch {}
  o.pwho = s;
  const r = (T, O) => X => X.t >= e - O * n && X.t < e - T * n,
    c = i.filter(r(0, 7)),
    p = i.filter(r(7, 14)),
    d = T => T.reduce((O, X) => O + Ws(X), 0),
    u = T => T.reduce((O, X) => O + X.sets.length, 0),
    h = T => (T.r > 0 && T.r <= 12 && T.w > 0 ? T.w * (1 + T.r / 30) : 0),
    m = (T, O) => T.reduce((X, Ct) => Math.max(X, ...Ct.sets.filter(Tt => Tt.n === O).map(h), 0), 0),
    f = i.filter(r(0, 21)),
    b = i.filter(r(21, 42)),
    v = new Map();
  for (const T of f) for (const O of T.sets) v.set(O.n, (v.get(O.n) || 0) + 1);
  const x = [...v.entries()]
      .sort((T, O) => O[1] - T[1])
      .map(([T]) => T)
      .filter(T => f.filter(O => O.sets.some(X => X.n === T)).length >= 2 && b.filter(O => O.sets.some(X => X.n === T)).length >= 2)
      .slice(0, 6)
      .map(T => {
        const O = m(f, T),
          X = m(b, T);
        return { n: T, b0: X, b1: O, ch: X ? (O - X) / X : 0 };
      })
      .filter(T => T.b0 && T.b1),
    M = T => (T.length ? T.reduce((O, X) => O + X.v, 0) / T.length : 0),
    _ = l.filter(r(0, 7)),
    j = l.filter(r(7, 14));
  let N = null;
  {
    const T = l.filter(O => O.t >= e - 35 * n);
    if (T.length >= 2 && T[T.length - 1].t - T[0].t >= 10 * n) {
      const O = T[0].t,
        X = T.length,
        Ct = T.reduce((lt, ft) => lt + (ft.t - O), 0) / X,
        Tt = M(T);
      let F = 0,
        ct = 0;
      for (const lt of T) ((F += (lt.t - O - Ct) * (lt.v - Tt)), (ct += (lt.t - O - Ct) ** 2));
      ct && (N = (F / ct) * 7 * n);
    }
  }
  let U = t ? ((rt && rt[t]) || []).slice() : Array.isArray(yt) && !yt._demo ? yt.slice() : [];
  const D = t ? me(t) : null;
  if (t && D && Array.isArray(D.m)) {
    const T = new Map(U.map(O => [O[0], O]));
    for (const O of D.m) T.has(O[0]) || T.set(O[0], O);
    U = [...T.values()];
  }
  U.sort((T, O) => (T[0] < O[0] ? -1 : 1));
  const S0 = aa("waistn"),
    S = U.filter(T => T[S0] > 0).length >= 2 ? S0 : aa("waist"),
    L = U.filter(T => T[S] > 0),
    J = U.length ? z(U[U.length - 1][0]).getTime() : 0,
    $ =
      L.length >= 2
        ? {
            a: L[L.length - 2],
            b: L[L.length - 1],
            d: L[L.length - 1][S] - L[L.length - 2][S],
            days: Math.round((z(L[L.length - 1][0]) - z(L[L.length - 2][0])) / n),
          }
        : null;
  let it = null,
    vt = {};
  if (t) {
    if (D && D.f) {
      it = D.f.t;
      for (const [T, O] of Object.entries(D.f.e || {})) vt[T] = { k: O[0], p: O[1] };
    }
  } else {
    it = o.mp && o.mp.me && o.mp.me.t;
    for (const [T, O] of Object.entries(o.eatT || {})) O && O.k && (vt[T] = O);
  }
  const Ht = [...Array(7)].map((T, O) => q(e - O * n)).filter(T => vt[T] && vt[T].k > 0),
    P = Ht.length ? Ht.reduce((T, O) => T + vt[O].k, 0) / Ht.length : 0,
    C = Ht.length ? Ht.reduce((T, O) => T + (vt[O].p || 0), 0) / Ht.length : 0,
    FVn = Ht.filter(T => vt[T].fv != null),
    FVa = FVn.length ? FVn.reduce((T, O) => T + vt[O].fv, 0) / FVn.length : 0;
  return {
    fvN: FVn.length,
    fvAvg: FVa,
    who: t,
    goal: Fi(t),
    n0: c.length,
    n1: p.length,
    t0: d(c),
    t1: d(p),
    s0: u(c),
    s1: u(p),
    lifts: x,
    bw0: M(_),
    bw1: M(j),
    bwN: _.length,
    bwLast: l.length ? l[l.length - 1] : null,
    bwFirst: l.length ? l[0] : null,
    rate: N,
    waist: $,
    lastM: J,
    mCount: U.length,
    T: it,
    nDays: Ht.length,
    kAvg: P,
    pAvg: C,
    hasSync: !!D,
    total: i.length,
  };
}
function Zc(t) {
  const e = [],
    n = (u, h) => e.push([u, h]),
    s = (u, h) => (h ? Math.round(((u - h) / h) * 100) : 0),
    i = Date.now(),
    l = t.bwLast ? t.bwLast.v : 0;
  if (
    (t.total
      ? t.n0
        ? t.n0 < t.n1
          ? n(
              "warn",
              a("Тренировок меньше, чем неделей раньше: ") + t.n1 + " → " + t.n0 + ". " + a("Узнайте причину: усталость, график, боль?"),
            )
          : n("ok", a("Регулярность: ") + TrN(t.n0, "трен. за неделю") + (t.n1 ? " (" + a("было ") + t.n1 + ")" : "") + ".")
        : n("bad", a("За последние 7 дней нет ни одной тренировки. Напомните о себе и предложите простой план на 2–3 тренировки."))
      : n("warn", a("Пока нет тренировок для анализа.")),
    t.n0 && t.n1 && t.t1)
  ) {
    const u = s(t.t0 / t.n0, t.t1 / t.n1);
    u <= -15
      ? n(
          "warn",
          a("Тоннаж за тренировку упал на ") +
            -u +
            "%. " +
            a("Проверьте сон, восстановление и калории — возможно, нужна разгрузочная неделя."),
        )
      : u >= 25
        ? n(
            "warn",
            a("Тоннаж за тренировку вырос на ") +
              u +
              "% " +
              a("за неделю — резкий скачок. Повышайте нагрузку плавно, на 5–10% в неделю, чтобы избежать перетренированности."),
          )
        : n("ok", a("Тоннаж: ") + oe(Math.round(t.t0)) + " " + Z() + ", " + a("за тренировку ") + (u > 0 ? "+" : "") + u + "%.");
  }
  const r = t.lifts.filter(u => u.ch < 0.01),
    c = t.lifts.filter(u => u.ch >= 0.02);
  if (
    (c.length &&
      n(
        "ok",
        a("Сила растёт: ") +
          c
            .slice(0, 3)
            .map(u => u.n + " +" + Math.round(u.ch * 100) + "%")
            .join(", ") +
          ".",
      ),
    r.length &&
      n(
        "warn",
        a("Нет прироста 3 недели: ") +
          r
            .slice(0, 3)
            .map(u => u.n)
            .join(", ") +
          ". " +
          a("Смените диапазон повторов, добавьте подход или сделайте разгрузочную неделю, затем снова повышайте вес."),
      ),
    t.bwN || n("warn", a("На этой неделе не было взвешиваний. Взвешивайтесь 1 раз в неделю — в один и тот же день, утром натощак.")),
    t.rate != null && l)
  ) {
    const u = (t.rate / l) * 100,
      h = t.bwFirst && i - t.bwFirst.t < 17 * 864e5,
      [m, f] = Qc(t.goal, u, h);
    n(
      m || (f ? "ok" : "info"),
      a("Вес: ") +
        (t.rate > 0 ? "+" : "") +
        at(Math.round(BwR(t.rate) * 100) / 100) +
        " " +
        Z() +
        a(" в неделю") +
        " (" +
        (u > 0 ? "+" : "") +
        at(Math.round(u * 100) / 100) +
        " %)" +
        (f ? " — " + f : a(" — укажите цель в «Питании», чтобы Million оценил темп.")),
    );
  } else
    t.bw0 &&
      t.bw1 &&
      n(
        t.goal ? "ok" : "info",
        a("Средний вес: ") + oe(Math.round(t.bw1 * 10) / 10) + " → " + oe(Math.round(t.bw0 * 10) / 10) + " " + Z() + ".",
      );
  const p = t.goal === "dry" ? "loss" : t.goal === "recomp" ? "keep" : t.goal;
  if (
    (t.mCount
      ? i - t.lastM > 21 * 864e5 && n("warn", a("Замеры не обновлялись больше 3 недель — пора повторить."))
      : n("warn", a("Замеров нет. Попросите сделать замеры талии и бёдер — по ним видно, что уходит: жир или вода.")),
    t.waist && t.waist.days <= 45)
  ) {
    const u = Math.round(t.waist.d * 10) / 10,
      h = t.waist.days ? (u / t.waist.days) * 7 : 0;
    p === "loss" && t.rate != null && t.rate < 0 && u >= 0.5
      ? n(
          "warn",
          a("Вес снижается, а талия нет (") +
            (u > 0 ? "+" : "") +
            at(u) +
            a(" см). Проверьте, что замеры делаются в одно время и в одной точке."),
        )
      : p === "loss" && t.rate != null && t.rate >= -0.1 && u <= -1
        ? n("ok", a("Рекомпозиция: талия ") + at(u) + a(" см при стабильном весе — жир уходит, мышцы растут. Отличный знак."))
        : p === "mass" && h > 0.5
          ? n("warn", a("Талия растёт быстро (") + "+" + at(u) + a(" см). Набор идёт в жир — уменьшите профицит на 150–200 ккал."))
          : n(p ? "ok" : "info", a("Талия: ") + (u > 0 ? "+" : "") + at(u) + a(" см за ") + t.waist.days + " " + a("дн."));
  }
  const d = t.T;
  if (t.who && !t.hasSync) n("warn", a("Нет доступа к питанию клиента. Попросите открыть доступ — Million будет видеть съеденное."));
  else if (!d || !d.k) n("warn", a("Не задана норма КБЖУ — без неё нельзя оценить питание."));
  else if (t.nDays < 4) n("warn", a("Питание есть только за ") + t.nDays + a(" дн. из 7. Без меню на каждый день анализ неточный."));
  else {
    const u = s(t.kAvg, d.k);
    if (
      (p === "loss" && u > 10
        ? n(
            "bad",
            a("Калорий в среднем на ") +
              u +
              a("% больше нормы (") +
              et(t.kAvg) +
              " / " +
              et(d.k) +
              " " +
              a("ккал") +
              a("). Из-за этого вес может стоять."),
          )
        : p === "mass" && u < -10
          ? n(
              "bad",
              a("Калорий в среднем на ") +
                -u +
                a("% меньше нормы (") +
                et(t.kAvg) +
                " / " +
                et(d.k) +
                " " +
                a("ккал") +
                a("). Для набора нужен профицит — добавьте перекус."),
            )
          : Math.abs(u) > 15
            ? n(
                "warn",
                a("Калории отклоняются от нормы на ") +
                  (u > 0 ? "+" : "") +
                  u +
                  "% (" +
                  et(t.kAvg) +
                  " / " +
                  et(d.k) +
                  " " +
                  a("ккал") +
                  ").",
              )
            : n("ok", a("Калории в норме: в среднем ") + et(t.kAvg) + " / " + et(d.k) + " " + a("ккал") + "."),
      t.fvN >= 4 &&
        (t.fvAvg < 400
          ? n(
              "warn",
              a("Овощей и фруктов в среднем ") +
                et(t.fvAvg) +
                a(
                  " г в день — норма от 400 г (ВОЗ). Добавьте овощи к обеду и ужину и 1–2 фрукта: польза для сердца и сосудов растёт до 800 г в день.",
                ),
            )
          : n("ok", a("Овощи и фрукты: в среднем ") + et(t.fvAvg) + a(" г в день (норма от 400 г)."))),
      d.p &&
        t.pAvg &&
        t.pAvg < d.p * 0.85 &&
        n(
          "warn",
          a("Белка в среднем ") +
            et(t.pAvg) +
            a(" г из ") +
            et(d.p) +
            a(". Добавьте белковый продукт в 1–2 приёма: творог, яйца, мясо, рыбу или протеин."),
        ),
      t.rate != null && l && Math.abs(u) <= 10)
    ) {
      const h = (t.rate / l) * 100;
      (p === "loss" &&
        -h < 0.3 &&
        n("warn", a("Норма соблюдается, а вес почти стоит — снизьте калории на 100–150 ккал или добавьте 2000 шагов в день.")),
        p === "mass" &&
          h < 0.15 &&
          n("warn", a("Норма соблюдается, а вес не растёт — добавьте 150–200 ккал и следите за прогрессией весов.")));
    }
  }
  return e;
} /* Meta-analysis: 4 weeks vs the previous 4 across workouts, plan adherence, tonnage, weight, reports and the wellbeing check (clients),
   plus cross-data advice (wellbeing × load × sleep × adherence). Shown under the weekly analysis (Progress → Analysis). */
function WChart(L, h) {
  return Lr(
    L.slice()
      .sort((x, z) => (x.d < z.d ? -1 : 1))
      .map(x => ({ t: z(x.d).getTime(), v: WIx(x.a) })),
    { h: h, step: 1, lo: 0, hi: 10, aria: a("Динамика состояния"), empty: a("Нужно минимум 2 анкеты, чтобы построить график.") },
  );
}
function MetaC(t, e) {
  if (t && !WL) {
    WLg().then(() => A());
  }
  const D = 864e5,
    N = Date.now(),
    sp = o.pwho;
  o.pwho = t || "";
  let H_ = [],
    B_ = [];
  try {
    ((H_ = To()), (B_ = jr()));
  } catch {}
  o.pwho = sp;
  const w0 = H_.filter(x => x.t >= N - 28 * D),
    w1 = H_.filter(x => x.t >= N - 56 * D && x.t < N - 28 * D),
    T0 = w0.reduce((u, x) => u + Ws(x), 0),
    T1 = w1.reduce((u, x) => u + Ws(x), 0),
    tp = T1 ? Math.round(((T0 - T1) / T1) * 100) : null,
    pw = Math.round((w0.length / 4) * 10) / 10,
    d28 = q(N - 28 * D),
    td = mt(),
    PL = o.plans.filter(x => x.date >= d28 && x.date < td && (t ? I(x.who, t) : !x.who)),
    PD = PL.filter(x => {
      try {
        return !!PFx(x);
      } catch {
        return !1;
      }
    }).length,
    ad = PL.length ? Math.round((PD / PL.length) * 100) : null,
    bw = B_.filter(x => x.t >= N - 28 * D),
    bd = bw.length >= 2 ? bw[bw.length - 1].v - bw[0].v : null,
    rp = t ? o.reps.filter(x => I(Qt(x), t) && x.d >= d28).length : null,
    WLl = (t ? WLast(t) : LK() ? [] : MWL || (MWg().then(() => A()), [])).slice().sort((x, z) => (x.d < z.d ? 1 : -1)),
    w = WLl[0],
    wp = WLl[1],
    wi = w ? WIx(w.a) : null,
    wpi = wp ? WIx(wp.a) : null,
    tl = (v, l, s, wm) =>
      '<div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:26px">' +
      wm +
      '</i><span class="num">' +
      v +
      "</span><small>" +
      l +
      (s ? '<br><b class="rvd">' + s + "</b>" : "") +
      "</small></div>",
    R_ = [],
    rr = (k, m) => R_.push([k, m]);
  {
    if (!w)
      rr(
        "info",
        a(
          t
            ? "Оценку состояния ещё не заполняли. Отправьте анкету — Million учтёт сон, восстановление, суставы и стресс."
            : "Оцените своё состояние — 10 вопросов, 2 минуты. Million учтёт сон, восстановление, суставы и стресс.",
        ),
      );
    else {
      N - z(w.d).getTime() > 14 * D &&
        rr(
          "info",
          a(
            t
              ? "Последней анкете больше 2 недель — отправьте новую, чтобы видеть текущее состояние."
              : "Последней оценке больше 2 недель — пройдите её снова.",
          ),
        );
      wi < 5.5 &&
        rr(
          "bad",
          a("Плохое восстановление (") +
            WF1(wi) +
            "/10" +
            a(
              t
                ? ") — облегчите нагрузку на неделю и поговорите с клиентом."
                : ") — облегчите нагрузку на неделю: меньше подходов, больше сна.",
            ),
        );
      if (wpi != null && wi <= wpi - 1)
        tp != null && tp >= 10
          ? rr(
              "bad",
              a("Состояние ухудшается на фоне роста нагрузки (тоннаж +") +
                tp +
                a("%) — признаки перегрузки. Сделайте разгрузочную неделю: объём −30–50%."),
            )
          : rr(
              "warn",
              a("Состояние ухудшилось: ") +
                WF1(wpi) +
                " → " +
                WF1(wi) +
                a(t ? ". Спросите, что изменилось: сон, работа, питание." : ". Подумайте, что изменилось: сон, работа, питание."),
            );
      else
        wpi != null && wi >= wpi + 1 && rr("ok", a("Состояние улучшилось: ") + WF1(wpi) + " → " + WF1(wi) + a(" — текущий план подходит."));
      w.a[0] <= 4 &&
        pw >= 4 &&
        rr("warn", a("Мало сна при 4+ тренировках в неделю — восстановление не успевает. Уберите одну тренировку или облегчите их."));
    }
  }
  PL.length >= 3 &&
    ad < 60 &&
    rr(
      "warn",
      a("Выполнено только ") +
        PD +
        a(" из ") +
        PL.length +
        a(" запланированных тренировок за 4 недели — упростите план или уменьшите число тренировок."),
    );
  PL.length >= 3 &&
    ad >= 90 &&
    rr("ok", a("Регулярность отличная: ") + PD + a(" из ") + PL.length + a(" запланированных тренировок выполнено."));
  !w0.length && rr("warn", a("Нет тренировок за 4 недели — начните с 2 коротких тренировок в неделю."));
  const low = w
    ? WQ.map((q, i) => [WN(i, w.a[i]), a(q[1])])
        .filter(x => x[0] <= 5)
        .sort((x, y_) => x[0] - y_[0])
        .slice(0, 3)
    : [];
  return (
    '<div class="gcard mtac"><div class="gh"><div><span class="gt">🧠 ' +
    a("Мета-анализ") +
    " · " +
    a("4 недели") +
    '</span><p class="gnote" style="margin:4px 0 0">' +
    a(
      "Million сводит тренировки, отчёты, вес, замеры, питание и оценку состояния за 4 недели и сравнивает с предыдущими 4. Это ориентир, а не диагноз.",
    ) +
    '</p></div></div><div class="tiles mtl">' +
    tl(at(pw), a("трен. в неделю"), w1.length ? (w0.length >= w1.length ? "+" : "") + (w0.length - w1.length) : "", "Workout") +
    tl(ad != null ? ad + "%" : "—", a("выполнено плана"), PL.length ? PD + "/" + PL.length : "", "Plan") +
    tl(
      T0 ? (T0 >= 1e3 ? at(Math.round(T0 / 100) / 10) + a(" т") : oe(Math.round(T0))) : "—",
      a("тоннаж"),
      tp != null ? (tp > 0 ? "+" : "") + tp + "%" : "",
      "Weight",
    ) +
    tl(bd != null ? (bd > 0 ? "+" : "") + at(Math.round(BwR(bd) * 10) / 10) : "—", a("вес за 4 нед.") + ", " + Z(), "", "Body") +
    tl(
      wi != null ? WF1(wi) : "—",
      a("состояние"),
      wpi != null ? (wi >= wpi ? "+" : "") + WF1(Math.round((wi - wpi) * 10) / 10) : "",
      "Well",
    ) +
    (t ? tl(rp, a("отчётов"), "", "Report") : "") +
    "</div>" +
    (WLl.length
      ? '<div class="gh" style="margin-top:12px"><span class="gt" style="font-size:14px">❤️ ' +
        a("Динамика состояния") +
        '</span></div><div class="chart">' +
        WChart(WLl) +
        "</div>" +
        (low.length ? '<p class="gnote">' + a("Слабые места: ") + low.map(x => x[1] + " " + x[0] + "/10").join(" · ") + "</p>" : "")
      : "") +
    (!t && LK()
      ? '<div class="kbnote" style="margin:12px 0 0"><p style="margin:0">🔒 ' +
        a("Рекомендации мета-анализа доступны по подписке.") +
        "</p></div>"
      : R_.length
        ? '<div class="gh" style="margin-top:12px"><span class="gt" style="font-size:14px">' +
          a("Рекомендации") +
          '</span></div><div class="stack" style="gap:8px;margin-top:8px">' +
          R_.map(
            ([k, m]) =>
              '<div class="rvtip ' +
              k +
              '"><span>' +
              (k === "bad" ? "🔴" : k === "warn" ? "🟡" : k === "info" ? "⚪" : "🟢") +
              "</span><p>" +
              y(m) +
              "</p></div>",
          ).join("") +
          "</div>"
        : "") +
    (t
      ? '<div class="btnrow" style="margin-top:12px"><button class="btn" data-a="clwell" data-x="' +
        y(t) +
        '">❤️ ' +
        a("Подробнее") +
        '</button><button class="btn primary" data-a="wreq" data-x="' +
        y(t) +
        '">📩 ' +
        a("Отправить анкету") +
        "</button></div>"
      : '<div class="btnrow" style="margin-top:12px"><button class="btn" data-a="mywell">❤️ ' +
        a("Подробнее") +
        '</button><button class="btn primary" data-a="mwgo">✍️ ' +
        a("Пройти оценку") +
        "</button></div>") +
    "</div>"
  );
}
function Hh(t) {
  const e = Hl(t),
    n = Zc(e),
    s = Date.now(),
    i = (p, d, u, w) =>
      '<div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:' +
      ({ Workout: 24, Weight: 27, Body: 38 }[w] || 27) +
      'px">' +
      w +
      '</i><span class="num">' +
      p +
      "</span><small>" +
      d +
      (u ? '<br><b class="rvd">' + u + "</b>" : "") +
      "</small></div>",
    l = (p, d) => (d ? (p >= d ? "+" : "") + Math.round(((p - d) / d) * 100) + "%" : ""),
    r = { loss: a("Похудение"), dry: a("Сушка"), recomp: a("Рекомпозиция"), keep: a("Поддержание"), mass: a("Набор") }[e.goal];
  return (
    '<div class="gcard"><div class="gh"><div><span class="gt">📊 ' +
    a("Анализ недели") +
    '</span><p class="gnote" style="margin:4px 0 0">' +
    R(s - 6 * 864e5) +
    " – " +
    R(s) +
    (r ? " · " + a("цель: ") + r : "") +
    '</p></div></div><div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:10px">' +
    i(e.n0, a("тренировок"), e.n1 !== e.n0 ? (e.n0 > e.n1 ? "+" : "") + (e.n0 - e.n1) : "", "Workout") +
    i(oe(Math.round(e.t0)), a("тоннаж, ") + Z(), l(e.t0, e.t1), "Weight") +
    i(
      e.bw0 ? oe(Math.round(e.bw0 * 10) / 10) : "—",
      a("ср. вес, ") + Z(),
      e.bw0 && e.bw1 ? (e.bw0 - e.bw1 > 0 ? "+" : "") + at(Math.round(BwR(e.bw0 - e.bw1) * 10) / 10) : "",
      "Body",
    ) +
    '</div><div class="stack" style="gap:8px;margin-top:12px">' +
    n
      .map(
        ([p, d]) =>
          '<div class="rvtip ' +
          p +
          '"><span>' +
          (p === "bad" ? "🔴" : p === "warn" ? "🟡" : p === "info" ? "⚪" : "🟢") +
          "</span><p>" +
          y(d) +
          "</p></div>",
      )
      .join("") +
    "</div>" +
    (t
      ? '<div class="btnrow" style="margin-top:12px">' +
        ai(t, "btn", "", "📏") +
        '<button class="btn primary" data-a="rvsend" data-x="' +
        y(t) +
        '">📤 ' +
        a("Отправить советы") +
        "</button></div>"
      : "") +
    '<p class="note">' +
    a("Сравниваются последние 7 дней с предыдущими 7. Нормы: похудение 0,5–1 % веса в неделю, набор 0,25–0,5 % (Iraki 2019).") +
    "</p></div>" +
    MetaC(t, e)
  );
}
const Th = {
  rvsend(t) {
    const e = Hl(t),
      n = Zc(e).filter(i => i[0] !== "ok" && i[0] !== "info"),
      s =
        (we() || a("Тренер")) +
        ": " +
        a("итоги недели") +
        `
` +
        (n.length
          ? n.map(i => "• " + i[1]).join(`
`)
          : a("Всё по плану — так держать! 💪"));
    if ((k("light"), ht)) {
      $e("https://t.me/" + Yn + "/" + is, s);
      return;
    }
    tt(a("Доступно в Telegram"));
  },
  clan(t) {
    (W(), (o.tab = "prog"), (o.ptab = "an"), (o.pwho = t), (o.mwho = t), A(), window.scrollTo(0, 0));
  },
};
let td = 0;
function _h(t) {
  const e = Hl(t),
    n = Oo(t),
    s = [],
    i = (u, h, m) => s.push({ lv: u, lab: h, act: m }),
    l = e.bwLast ? e.bwLast.v : 0,
    r = Date.now(),
    c = e.goal === "dry" ? "loss" : e.goal,
    p = yn(t);
  if (
    (n.unread &&
      i(2, a("новые отчёты: ") + n.unread, a("Посмотрите отчёты и дайте обратную связь: похвалите за выполненное и поправьте ошибки.")),
    (e.total || n.rp) &&
      (!e.n0 && (p || n.rp)
        ? i(
            3,
            a("0 тренировок за 7 дней"),
            a("Напишите клиенту: узнайте, что помешало, и предложите 2–3 коротких тренировки на эту неделю."),
          )
        : e.n0 < e.n1 &&
          i(1, a("тренировок меньше: ") + e.n1 + "→" + e.n0, a("Спросите о самочувствии и графике — возможно, план стоит упростить."))),
    !n.next &&
      (n.pl || n.rp || e.total) &&
      i(2, a("нет плана"), a("Запланированных тренировок нет — составьте план или программу на следующую неделю.")),
    e.rate != null && l && c)
  ) {
    const u = (e.rate / l) * 100,
      h = e.bwFirst && r - e.bwFirst.t < 17 * 864e5,
      [m] = Qc(c, u, h);
    if (m === "bad" || m === "warn") {
      const f = (e.rate > 0 ? "+" : "") + at(Math.round(BwR(e.rate) * 10) / 10) + " " + Z() + a("/нед"),
        b =
          c === "loss"
            ? u > 0.1
              ? a("Вес растёт на похудении — проверьте меню дня клиента.")
              : -u > 1
                ? a("Худеет слишком быстро — добавьте 100–200 ккал, чтобы сохранить мышцы.")
                : a("Худеет медленнее нормы — уменьшите норму на 100–150 ккал или добавьте шаги.")
            : c === "mass"
              ? u < -0.1
                ? a("Вес падает на наборе — добавьте 200–300 ккал.")
                : u > 0.55
                  ? a("Набирает слишком быстро — уберите 150–250 ккал, чтобы не набирать жир.")
                  : a("Набор медленнее нормы — добавьте 100–200 ккал и следите за прогрессией весов.")
              : a("Вес уходит от поддержания — скорректируйте калории.");
      i(m === "bad" ? 3 : 2, a("темп веса ") + f, b);
    }
  }
  (p &&
    !e.bwN &&
    (e.total || e.bwLast) &&
    i(1, a("не взвешивался"), a("Попросите взвешиваться 1 раз в неделю — в один и тот же день, утром натощак.")),
    e.mCount && r - e.lastM > 21 * 864e5
      ? i(1, a("замеры устарели"), a("Отправьте запрос на замеры — по талии видно, что уходит: жир или вода."))
      : !e.mCount &&
        (e.total || n.rp) &&
        i(1, a("нет замеров"), a("Отправьте запрос на замеры, чтобы видеть изменения тела, а не только вес.")));
  const d = e.lifts.filter(u => u.ch < 0.01);
  if (
    (d.length &&
      i(1, a("плато: ") + d[0].n, a("Нет прироста 3 недели — смените диапазон повторов, добавьте подход или сделайте разгрузку.")),
    p && e.T && e.T.k && e.nDays >= 4)
  ) {
    const u = Math.round(((e.kAvg - e.T.k) / e.T.k) * 100);
    (((c === "loss" && u > 10) || (c === "mass" && u < -10) || Math.abs(u) > 15) &&
      i(
        (c === "loss" && u > 10) || (c === "mass" && u < -10) ? 3 : 2,
        a("калории ") + (u > 0 ? "+" : "") + u + "%",
        u > 0
          ? a("Ест больше нормы — обсудите, какие приёмы сложно соблюдать, и упростите меню.")
          : a("Ест меньше нормы — добавьте простой перекус: йогурт, творог, протеин, орехи."),
      ),
      e.T.p &&
        e.pAvg &&
        e.pAvg < e.T.p * 0.85 &&
        i(1, a("мало белка"), a("Белка меньше 85 % нормы — добавьте белковый продукт в 1–2 приёма.")));
  } else
    p &&
      e.T &&
      e.T.k &&
      e.nDays < 4 &&
      i(
        1,
        a("мало данных о питании"),
        a("Питание клиента есть меньше чем за 4 дня из 7 — проверьте, что у него есть меню на каждый день."),
      );
  return (
    !p &&
      (n.pl || n.rp) &&
      i(0, a("нет доступа"), a("Попросите открыть доступ — Million будет видеть тренировки, вес и питание и подсказывать точнее.")),
    s.sort((u, h) => h.lv - u.lv),
    s
  );
}
function CiO() {
  try {
    return localStorage.getItem("tb_cio") === "1";
  } catch {
    return !1;
  }
}
