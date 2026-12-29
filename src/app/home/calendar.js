function B0() {
  const t = (e, n, s) =>
    '<button class="qbtn" data-a="' +
    e +
    '"><i class="qbg" aria-hidden="true">' +
    n +
    '</i><span class="qi">' +
    n +
    "</span><span><b>" +
    s +
    "</b></span></button>";
  return (
    '<div class="qmenu qgrid qg5">' +
    t("qtrain", Rt.logo, a("Программа тренировок")) +
    t("qfood", Rt.food, a("КБЖУ и меню")) +
    t("bioopen", Rt.dna, a("Техника упражнений")) +
    t(
      "mywell",
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/><path d="M7.5 12.5h2.6l1.4-2.4 2 4 1.3-1.6h1.7"/></svg>',
      a("Оценка состояния"),
    ) +
    t("coaches", Rt.find, a("Найти тренера")) +
    "</div>"
  );
}
function xd(t, e) {
  const n = t.items.reduce((i, l) => i + (ce(o.ex[l.x]) ? 0 : l.s.filter(r => !r[2]).length), 0),
    s = t.items.filter(i => ce(o.ex[i.x])).length;
  return (
    '<div class="plan pmini"><div style="min-width:0;flex:1"><div class="eyebrow">' +
    (e ? a("План · ") + E(t.date) : a("План на сегодня")) +
    "</div><b>" +
    y(t.name || a("Тренировка")) +
    '</b><span class="muted" style="font-size:13px">' +
    (t.items.length - s) +
    " " +
    a("упр.") +
    " · " +
    n +
    " " +
    a("раб. подх.") +
    (s ? " · " + a("кардио") : "") +
    '</span></div><button class="btn primary" data-a="pstart" data-x="' +
    y(t.id) +
    '">' +
    a("Начать") +
    "</button></div>"
  );
}
function N0(t, e) {
  const n = o.tpHide,
    s =
      t || e
        ? '<button class="link" data-a="tphide">' + a(n ? "Показать" : "Скрыть") + "</button>"
        : '<button class="link" data-a="calopen">' + a("Все планы") + " →</button>";
  let i = '<div class="h2row"><h2>' + a("Тренировка по плану") + "</h2>" + s + "</div>";
  return t
    ? i + (n ? xd(t, !1) : Da(t)) + '<div style="height:6px"></div>'
    : e
      ? i +
        (n
          ? xd(e, !0)
          : '<p class="muted" style="margin:-4px 2px 8px;font-size:13px">' +
            a(
              o.hist.some(w => q(w.s) === mt())
                ? "Сегодняшняя тренировка выполнена. Следующая:"
                : "На сегодня плана нет. Следующая тренировка:",
            ) +
            "</p>" +
            Da(Object.assign({}, e, { _early: 1 }))) +
        '<div style="height:6px"></div>'
      : i +
        '<div class="plan" style="gap:10px"><b>' +
        a("Плана пока нет") +
        '</b><span class="muted" style="font-size:14px">' +
        a("Составьте программу — тренировки сами появятся в календаре, а здесь будет тренировка на сегодня.") +
        '</span></div><div style="height:6px"></div>';
}
function I0() {
  const t = new Date(),
    e = new Date(t.getFullYear(), t.getMonth(), 1),
    n = e.getMonth(),
    s = q(e).slice(0, 7),
    i = mt(),
    l = dt(e, -((e.getDay() + 6) % 7)),
    r = new Map(),
    c = (u, h) => {
      (r.has(u) || r.set(u, { w: 0, p: 0 }), r.get(u)[h]++);
    };
  for (const u of o.hist) {
    const h = q(u.s);
    h.slice(0, 7) === s && c(h, "w");
  }
  for (const u of o.plans)
    !u.who && !u.done && u.date && u.date.slice(0, 7) === s && (c(u.date, "p"), u.st === "miss" && (r.get(u.date).miss = 1));
  for (const [u, h] of r) !h.w && h.p && u < i && (h.miss = 1);
  let p = e.toLocaleDateString(ia, { month: "long", year: "numeric" });
  p = p.charAt(0).toUpperCase() + p.slice(1);
  let d =
    '<div class="h2row"><h2>' +
    p +
    '</h2><button class="link" data-a="calopen">' +
    a("Календарь") +
    ' →</button></div><div class="week"><div class="mgrid" style="margin-top:0">' +
    le.map(u => '<span class="wh">' + u + "</span>").join("");
  let W0 = 0;
  for (let u = 0; u < 42; u++)
    if (q(dt(l, u)) === i) {
      W0 = (u / 7) | 0;
      break;
    }
  for (let u = W0 * 7; u < W0 * 7 + 7; u++) {
    const h = dt(l, u);
    const m = q(h),
      f = h.getMonth() === n,
      b = r.get(m);
    d +=
      '<button class="mday' +
      (f ? "" : " out") +
      (m === i ? " today" : "") +
      (m < i && !b ? " past" : "") +
      '" data-a="hday" data-x="' +
      m +
      '" data-d="' +
      m +
      '">' +
      h.getDate() +
      '<span class="dots">' +
      (b && b.w && !b.miss ? '<i class="ck">✓</i>' : b && b.miss ? '<i class="xk">✕</i>' : b && b.p ? '<i class="pl"></i>' : "") +
      ZapDt(m) +
      "</span></button>";
  }
  return (
    d +
    '</div><div class="mleg"><span><b style="color:var(--accent)">✓</b>' +
    a("выполнено") +
    '</span><span><b style="color:var(--danger,#FF5B47)">✕</b>' +
    a("не выполнено") +
    '</span><span><i style="background:transparent;box-shadow:inset 0 0 0 2px var(--accent)"></i>' +
    a("план") +
    "</span></div></div>"
  );
}
const $0 = {
  tphide() {
    o.tpHide = !o.tpHide;
    try {
      localStorage.setItem("tb_tphide", o.tpHide ? "1" : "0");
    } catch {}
    (k("light"), A());
  },
  clopen(t) {
    const e = "c:" + t,
      n = new Set(o.plans.filter(i => i.who).map(i => i.who)).size === 1,
      s = un[e] != null ? un[e] : n;
    ((un[e] = !s), Ti(), k("light"), A());
  },
  clwk(t) {
    const e = "w:" + t,
      n = t.split("|").pop(),
      s =
        un[e] != null
          ? un[e]
          : n ===
            (() => {
              const i = t.slice(0, t.lastIndexOf("|")),
                l = [...new Set(o.plans.filter(r => r.who === i).map(r => da(r.date)))].sort();
              return l.find(r => r >= da(mt())) || l[0];
            })();
    ((un[e] = !s), Ti(), k("light"), A());
  },
  hgenc() {
    if (!Se()) return $t("coach", a("Программы для клиентов доступны в тарифе «Коуч»."), () => {});
    ((o.confirm = null),
      (o._gsec = ""),
      (o._gsoM = {}),
      (o._gcalo = null),
      (o._gcuro = null),
      o.gen && delete o.gen.lock,
      H(on(), "gen"),
      o.gen.who == null && ((o.gen.who = ""), ae()));
  },
  cohide() {
    (vn(), (wn.coh = 1), sa(), k("light"), A());
  },
  onbhide() {
    (vn(), (wn.hide = 1), sa(), k("light"), A());
  },
  onbgo() {
    const t = en(mt()),
      e =
        o.plans
          .filter(n => !n.who && !n.done && n.date >= mt() && !/^pdemo/.test(String(n.id)))
          .sort((n, s) => (n.date < s.date ? -1 : 1))[0] || t;
    e ? G.pstart(e.id) : G.start();
  },
  onbme() {
    (W(), (o.home = "me"));
    try {
      localStorage.setItem("tb_home", "me");
    } catch {}
    (A(), window.scrollTo(0, 0), setTimeout(() => G.genopen(), 260));
  },
  onbhave() {
    (W(), (o.home = "me"));
    try {
      localStorage.setItem("tb_home", "me");
    } catch {}
    (vn(), (wn.hide = 1), (wn.hv = 1), sa(), A(), tt(a("Откройте ссылку от тренера — план появится на главном экране")));
  },
  onbcoach() {
    (W(), (o.home = "coach"), vn(), (wn.rc = 1), sa(), Nd());
    try {
      localStorage.setItem("tb_home", "coach");
    } catch {}
    (vn(), (wn.hide = 1), sa(), A(), window.scrollTo(0, 0));
  },
  homeseg(t) {
    const pv = o.home === "coach" ? "coach" : "me";
    o.home = t === "coach" ? "coach" : "me";
    try {
      localStorage.setItem("tb_home", o.home);
    } catch {}
    (k("light"), A(), window.scrollTo(0, 0));
    /* an empty list of clients: lost ones are asked for at once (restore-cards.js) */
    o.home === "coach" && pv !== "coach" && !(o.cl || []).length && JCsy._t && JCsy().catch(ErB);
    const e = w(".hsw");
    e && pv !== o.home && !yo && !window.__hswD && ((e.dataset.on = pv), e.offsetWidth, (e.dataset.on = o.home));
  },
  clsec(t) {
    ((o.clsec = t), k("light"));
    const e = o._cln;
    e && H(sn(e), "clcard");
  },
  clfmt(t) {
    o.cl = o.cl || [];
    let e = Fe(t);
    (e || ((e = { n: t, at: Date.now() }), o.cl.push(e)),
      (e.fmt = e.fmt === "on" ? "off" : "on"),
      an(),
      k(),
      tt(e.fmt === "on" ? a("Формат: онлайн") : a("Формат: офлайн, в зале")),
      H(sn(t), "clcard"),
      A());
  },
  clpay(t) {
    return ((o._pk = null), (o._pw = null), (o.clsec = "other"), G.clcard(t));
  },
  clpayadd(t) {
    ((o._pk = null), (o._pw = null), (o._pd = null), (o._pu = null), (o._puE = 0), (o._ps = null), (o._pdy = null), H(qi(t), "clpayadd"));
  },
  clpk(t) {
    const e = (w("#psum") || {}).value;
    ((o._ps = null),
      (o._pdy = null),
      (o._puE = 0),
      (o._pd = (w("#pdate") || {}).value || o._pd),
      o._puE ? (o._pu = (w("#puntil") || {}).value || o._pu) : (o._pu = null),
      (o._pk = t));
    const n = o._cln;
    w("#sheetBody").innerHTML = qi(n);
    const s = fa(n).find(i => i.id === t);
    (s && w("#psum") && (w("#psum").value = s.price), k("light"));
  },
  clpw(t) {
    const e = (w("#psum") || {}).value;
    (q0(),
      (o._pd = (w("#pdate") || {}).value || o._pd),
      (o._pu = (w("#puntil") || {}).value || o._pu),
      (o._pw = t),
      (w("#sheetBody").innerHTML = qi(o._cln)),
      w("#psum") && (w("#psum").value = e),
      k("light"));
  },
  clpaydel(t) {
    const e = t.lastIndexOf("|"),
      n = t.slice(0, e),
      s = +t.slice(e + 1),
      i = Fe(n);
    if (!i || !i.pay || !i.pay.hist || !i.pay.hist[s]) return;
    const l = "pd" + s,
      r = () => {
        const d = w(".panel") ? w(".panel").scrollTop : 0;
        Jt === "clcard" ? ((w("#sheetBody").innerHTML = sn(n)), w(".panel") && (w(".panel").scrollTop = d)) : A();
      };
    if (o.confirm !== l) {
      ((o.confirm = l),
        k("light"),
        r(),
        setTimeout(() => {
          o.confirm === l && ((o.confirm = null), r());
        }, 4e3));
      return;
    }
    o.confirm = null;
    if (ZapL(i) && i.pay.bk) {
      if (!ZapDp(i, s)) return tt(a("На телефоне нет места. Освободите память и повторите."));
      (k("ok"), tt(a("Оплата удалена")), r());
      return;
    }
    const c = i.pay,
      p = s === 0;
    if ((c.hist.splice(s, 1), p))
      if (c.prev && c.prev.until) i.pay = Object.assign({}, c.prev, { hist: c.hist });
      else if (!c.hist.length) i.pay = null;
      else {
        const d = c.hist[0];
        ((c.until = d[4] || c.until), (c.from = q(new Date(d[0]))), delete c.prev);
      }
    else c.hist.length || (i.pay = null);
    (an(), k("ok"), tt(a("Оплата удалена")), r());
  },
  clpaysave(t) {
    const e = fa(t),
      n = Fe(t),
      s = o._pk || (n && n.pay && n.pay.pk) || (e[1] || e[0]).id,
      i = e.find(x => x.id === s) || e[0],
      l = Math.round(+String((w("#psum") || {}).value || "").replace(/\D/g, ""));
    if (!(l > 0)) {
      tt(a("Укажите сумму"));
      return;
    }
    const r = /^\d{4}-\d{2}-\d{2}$/.test((w("#pdate") || {}).value || "") ? w("#pdate").value : mt(),
      c = /^\d{4}-\d{2}-\d{2}$/.test((w("#puntil") || {}).value || "") ? w("#puntil").value : ZapTo(t, r, i.days, i.s);
    if (c < r) {
      tt(a("Дата окончания раньше даты оплаты"));
      return;
    }
    const p = (w("#pses") || {}).value,
      d = p === "" || p == null ? i.s : Math.max(0, Math.min(999, Math.round(+p) || 0)),
      dy = Math.round(+(w("#pdays") || {}).value) || i.days,
      /* linked (booking): the end is counted from the membership in force, the days of the pack stay what they are */
      u = ZapLn(t) && c === ZapTo(t, r, dy, d) ? dy : Math.max(1, Math.round((z(c) - z(r)) / 864e5));
    o.cl = o.cl || [];
    let h = Fe(t);
    h || ((h = { n: t, at: Date.now() }), o.cl.push(h));
    const m = h.pay || {},
      f = m.left < 0 ? -m.left : 0,
      b =
        d !== i.s || u !== i.days
          ? d > 0
            ? TrN(d) + " · " + u + " " + a("дн.")
            : a("Без лимита занятий") + " · " + u + " " + a("дн.")
          : i.n,
      lk = ZapL(h),
      v = h.pay ? { pk: m.pk, pn: m.pn, tot: m.tot, days: m.days, left: m.left, from: m.from, until: m.until } : null;
    if (lk) {
      /* a linked client (booking): the balance is counted by the server, the lessons left are added */
      const x = { s: d, until: c, pk: i.id, pn: i.n, sum: l, lb: b, w: o._pw || "Наличные", from: r, days: u };
      x.ms = r === mt() ? Date.now() : z(r).getTime() + 12 * 36e5 + (Date.now() % 36e5);
      if (!ZapPd(h, x)) return tt(a("На телефоне нет места. Освободите память и повторите."));
      (k("ok"), tt(a("Оплата сохранена")), A(), (o.clsec = "other"), G.clcard(t));
      return;
    }
    ((h.pay = {
      pk: i.id,
      pn: i.n,
      tot: d,
      days: u,
      left: d ? d - f : 0,
      from: r,
      until: c,
      prev: v,
      hist: [[z(r).getTime() + 12 * 36e5 + (Date.now() % 36e5), l, b, o._pw || "Наличные", c], ...(m.hist || [])]
        .sort((x, M) => M[0] - x[0])
        .slice(0, 40),
    }),
      an(),
      k("ok"),
      tt(a("Оплата сохранена")),
      A(),
      (o.clsec = "other"),
      G.clcard(t));
  },
  clpayrem(t) {
    const e = Po(t),
      n =
        (we() ? we() + ": " : "") + a("Напоминаю про оплату тренировок") + (e.cls ? " — " + e.t.toLowerCase() : "") + ". " + a("Спасибо!");
    if ((k("light"), ht)) {
      $e("https://t.me/" + Yn, n);
      return;
    }
    try {
      (navigator.clipboard.writeText(n), tt(a("Текст напоминания скопирован")));
    } catch {
      tt(n);
    }
  },
  cloff(t) {
    if (!Be(t)) return $t("coach", a("Тренировки с клиентами доступны в тарифе «Коуч»."), () => {});
    if (o.act && !EmA()) {
      (tt(a("Сначала завершите текущую тренировку")), W(), (o.tab = "train"), A());
      return;
    }
    ((o._offn = t), H(pu(t), "cloff"));
  },
  cloffgo(t) {
    const e = o._offn;
    if (!e) return;
    const n = t && o.plans.find(s => s.id === t);
    ((o.act = { id: Date.now().toString(36), s: Date.now(), sets: [], order: n ? n.items.map(s => s.x) : [], notes: {}, who: e }),
      +Ll(e).w > 0 && (o.act.bw = +Ll(e).w),
      n &&
        Object.assign(o.act, {
          plan: n.items.map(s => ({ x: s.x, s: SoT(s.s).map(i => i.slice()), ...(s.ss ? { ss: 1 } : {}) })),
          wpid: n.id,
          pname: n.name || "",
          pc: Object.fromEntries(n.items.filter(s => s.c).map(s => [s.x, s.c])),
        }),
      (o.draft = {}),
      n &&
        n.items.forEach(s => {
          const i = s.s[0] || [0, 10];
          o.draft[s.x] = { w: i[0], r: i[1], wu: i[2] || 0 };
        }),
      (o.openEx = o.act.order[0]),
      (o.rest.end = 0),
      It(),
      W(),
      (o.tab = "train"),
      k("medium"),
      A(),
      window.scrollTo(0, 0));
  },
  clmpget(t) {
    let e = ((o.mp && o.mp.list) || []).find(n => I(n.who, t));
    if (!e) {
      if (!Be(t)) return ($t("coach", a("Планы питания для клиентов доступны в тарифе «Коуч»."), () => {}), null);
      ((e = ba("m" + Date.now().toString(36), { who: Y(t, 30), name: "" })), o.mp.list.push(e), mn(e));
    }
    return ((o.msel = e.id), e);
  },
  clkbju(t) {
    G.clmpget(t) && ((o.tab = "food"), A(), G.mpkbju());
  },
  acundo() {
    const r = o._acu;
    if (!r) return;
    for (const [i, j] of r.sn) {
      const p = o.plans.find(q => q.id === i);
      p && (p.items = JSON.parse(j));
    }
    (jt(), (o._acu = null), k("light"), A());
    const b = w("#acbox");
    b &&
      (b.innerHTML =
        "<p>↩ " +
        ["Изменения отменены — программа как была", "Зміни скасовано — програма як була", "Changes undone — the program is back as it was"][
          bn[Q] ?? 0
        ] +
        "</p>");
  },
  lapx() {
    const w0 = vn();
    ((w0.lapx = Date.now()), sa(), k("light"), A());
  },
  lapgo() {
    const w0 = vn();
    (Object.assign(w0, {
      lap: Date.now(),
      fresh: 1,
      at: Date.now(),
      tips: [],
      g3: 0,
      gx: 0,
      hide: 0,
      b0: o.hist.filter(q => !/^demo/.test(String(q.id))).length,
    }),
      sa());
    try {
      localStorage.removeItem("tb_hseen");
    } catch {}
    o.home = "me";
    try {
      localStorage.setItem("tb_home", "me");
    } catch {}
    const go = () => {
      (A(), G.genopen());
    };
    Ot && ht
      ? _t("/api/status", { lap: 1 })
          .then(q => {
            q && !q.error && (Object.assign(K, q, { ready: !0 }), nt.set("acc", JSON.stringify(q)));
          })
          .catch(() => {})
          .then(go)
      : go();
  },
  fsec(t) {
    ((o.fsec = t || null), k("light"), A(), window.scrollTo(0, 0));
  },
  fkbju() {
    o.msel = "me";
    const e = Vt();
    if (!e) return G.mpgenstart("k");
    G.mpkbju();
  },
  fmenu(_, __, C) {
    (C || (o.msel = "me"), (o.tab = "food"));
    const e = C ? Vt() : o.mp && o.mp.me,
      b = !!e && [0, 1, 2, 3, 4, 5, 6].some(n => ea(e.d[n] || []).k > 0),
      m = Kn().fm === "man" ? "man" : "auto",
      n = (x, i, t, u) => QT("fmgo", x + (C ? ":c" : ""), i, t, u);
    H(
      "<h3>" +
        a("Составить меню") +
        '</h3><div class="qmenu qgrid clq">' +
        n("auto", Rt.c_spark, a("Million составит"), b && m === "auto" ? a("составить заново") : a("под вашу норму КБЖУ")) +
        n("man", Rt.food, a("Составлю сам"), b && m === "man" ? a("продолжить") : a("свои продукты и граммы")) +
        '</div><div class="qth"><p><b>' +
        a("Million составит") +
        "</b> — " +
        a("меню на неделю под ваши калории и БЖУ: из продуктов базы или только из ваших. Любой продукт потом можно заменить.") +
        "</p><p><b>" +
        a("Составлю сам") +
        "</b> — " +
        a("вы сами добавляете продукты и граммы в каждый приём пищи. Калории и БЖУ за день считаются сами.") +
        "</p></div>",
      "fmq",
    );
  },
  cmenu() {
    G.fmenu(0, 0, 1);
  },
  fmgo(t) {
    const C = /:c$/.test(t || "");
    ((t = String(t || "").replace(":c", "")), C || (o.msel = "me"), (o.tab = "food"));
    const c = Kn();
    ((c.fm = t === "man" ? "man" : "auto"), Ue(), Jt && W());
    const e = Vt();
    if (!e) return ((o.fsec = null), G.mpgenstart("m"));
    const b = [0, 1, 2, 3, 4, 5, 6].some(n => ea(e.d[n] || []).k > 0);
    ((o.fsec = t === "man" && !b ? "menu" : null),
      A(),
      window.scrollTo(0, 0),
      +(e.t || {}).k ? G.mpmenu() : (tt(a(C ? "Сначала задайте КБЖУ клиента" : "Сначала задайте КБЖУ")), G.mpkbju()));
  },
  clmenu2(t) {
    const e = G.clmpget(t);
    if (!e) return;
    if (((o.tab = "food"), (o.fsec = null), A(), [0, 1, 2, 3, 4, 5, 6].some(s => ea(e.d[s] || []).k > 0))) {
      (W(), window.scrollTo(0, 0));
      return;
    }
    G.cmenu();
  },
  PCp(L, to, sh, tag) {
    let n = 0,
      sk = 0;
    const WP = /^(Тиж\.|Нед\.|Wk) (\d+) · /;
    (L.forEach((p, i) => {
      const d = sh ? q(dt(z(p.date), sh)) : p.date;
      if (o.plans.some(x => x.date === d && I(x.who, to))) {
        sk++;
        return;
      }
      const c = JSON.parse(JSON.stringify(p));
      ((c.id = "p" + Date.now().toString(36) + tag + i),
        (c.date = d),
        I(p.who, to) || PCw(c, to),
        (c.who = to),
        sh && (c.name = String(c.name || "").replace(WP, (m, w, k) => w + " " + (+k + Math.round(sh / 7)) + " · ")));
      ["sent", "done", "cpid", "sid", "wsid", "lk", "chg", "auto", "got", "gd", "st", "cmf", "rcv"].forEach(f => delete c[f]);
      (o.plans.push(c), n++);
    }),
      o.plans.sort((x, y) => (x.date < y.date ? -1 : 1)),
      jt(),
      k(n ? "ok" : "light"),
      A(),
      H(Gi(to), "clplans"),
      tt(TrS(a("Скопировано: {n} трен."), n).replace("{n}", n) + (sk ? " · " + a("пропущено занятых дней: ") + sk : "")));
  },
  wkcopy(t) {
    const who = t.slice(0, t.lastIndexOf("|")),
      wk = t.slice(t.lastIndexOf("|") + 1);
    ((un["w:" + who + "|" + q(dt(z(wk), 7))] = !0),
      Ti(),
      G.PCp(
        o.plans.filter(p => I(p.who, who) && !p.done && da(p.date) === wk),
        who,
        7,
        "k",
      ));
  },
  pcpto(t) {
    const C = ClR()
      .map(c => c.n)
      .filter(n => n && !I(n, t));
    H(
      '<button class="link" data-a="clplans" data-x="' +
        y(t) +
        '" style="margin-bottom:6px">‹ ' +
        y(t) +
        '</button><h3 style="margin:0 0 6px">📋 ' +
        a("Кому скопировать планы?") +
        '</h3><p class="muted" style="font-size:13px;margin:0 0 10px">' +
        a("Будущие тренировки скопируются на те же даты, затем отправьте их клиенту.") +
        '</p><div class="stack" style="gap:8px">' +
        C.map(n => '<button class="btn wide" data-a="pcpgo" data-x="' + y(t + "|" + n) + '">' + y(n) + "</button>").join("") +
        "</div>",
      "pcpto",
    );
  },
  pcpgo(t) {
    const i = t.indexOf("|"),
      fr = t.slice(0, i),
      to = t.slice(i + 1);
    G.PCp(
      o.plans.filter(p => I(p.who, fr) && !p.done && p.date >= mt()),
      to,
      0,
      "c",
    );
  },
  clplans(t) {
    ((o._gtn = t), H(Gi(t), "clplans"), PGt(t));
  },
  clcm(t) {
    ((o.clcm = +t == 0 ? 0 : (o.clcm || 0) + +t), k("light"));
    const e = o._cln,
      n = w(".panel"),
      s = n ? n.scrollTop : 0;
    e && (H(sn(e), "clcard"), n && (n.scrollTop = s));
  },
  clcardh(t) {
    ((o.clFromList = !1), G.clcard(t));
  },
  clwk2(t) {
    const e = t.slice(0, t.lastIndexOf("|")),
      n = t.slice(t.lastIndexOf("|") + 1),
      s = "w:" + t,
      i = [...new Set(o.plans.filter(c => I(c.who, e) && !c.done).map(c => da(c.date)))].sort(),
      l = i.find(c => c >= da(mt())) || i[0];
    ((un[s] = !(un[s] != null ? un[s] : n === l)), Ti(), k("light"));
    const r = w("#sheetBody");
    r && (r.innerHTML = Jt === "clplans" ? Gi(e) : sn(e));
  },
  clhid() {
    try {
      localStorage.setItem("tb_clhid", localStorage.getItem("tb_clhid") === "1" ? "" : "1");
    } catch {}
    (k("light"), A());
  },
  uphide() {
    try {
      localStorage.setItem("tb_uphide", localStorage.getItem("tb_uphide") !== "0" ? "0" : "1");
    } catch {}
    (k("light"), A());
  },
  clrepsc(t) {
    (k("light"), H(qr(t), "clreps"));
  },
  climp(t) {
    (k("light"),
      H(
        '<button class="link" data-a="clrepsc" data-x="' +
          y(t) +
          '" style="margin-bottom:6px">‹ ' +
          a("Отчёты") +
          '</button><h3 style="margin:0 0 4px">⤓ ' +
          a("Импорт истории тренировок") +
          " · " +
          y(t) +
          '</h3><p class="muted" style="margin:0 0 10px;font-size:13px">' +
          a("Одна строка — одно упражнение: дата; упражнение; подходы через запятую. Например:") +
          "<br><code>03.07.2026; Жим ногами; 250x7</code><br><code>27.11.2026; " +
          y(il("mrow")) +
          '; 190x6, 190x6</code></p><button class="btn wide" style="margin:0 0 8px" data-a="climppaste">📋 ' +
          a("Вставить из буфера") +
          '</button><textarea class="field nmk" id="climpt" rows="10" style="width:100%;font:500 14px/1.4 var(--body)" placeholder="03.07.2026; Жим ногами; 250x7"></textarea><button class="btn primary wide" style="margin-top:12px" data-a="climpgo" data-x="' +
          y(t) +
          '">' +
          a("Импортировать") +
          "</button>",
        "climp",
      ));
  },
  climppaste() {
    const e = w("#climpt");
    if (!e) return;
    try {
      navigator.clipboard
        .readText()
        .then(t => {
          t && ((e.value = t), k("light"));
        })
        .catch(() => {
          (e.focus(), tt(a("Нажмите и удерживайте поле, затем «Вставить»")));
        });
    } catch {
      (e.focus(), tt(a("Нажмите и удерживайте поле, затем «Вставить»")));
    }
  },
  climpgo(t) {
    /* coach imports a client's past workouts from text (owner 30.11): one report per date, ids from name+date so a repeat import adds nothing */ const Lw =
        v =>
          String(v || "")
            .trim()
            .toLowerCase()
            .replace(/ё/g, "е"),
      EXN = v => {
        const N = Lw(v),
          k0 = Object.keys(xs).find(q0 => Array.isArray(xs[q0]) && xs[q0].some(x => Lw(x) === N));
        if (k0) return il(k0);
        const e0 = o.ex.find(x => Lw(x) === N);
        return e0 || Y(String(v).trim(), 60);
      },
      HS = v => {
        let h = 5381;
        for (const ch of v) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
        return h.toString(36);
      },
      D = new Map(),
      bad = [];
    ((w("#climpt") || {}).value || "").split(/\n/).forEach((L, i) => {
      if (((L = L.trim()), !L)) return;
      const P = L.split(/\s*[;|\t]\s*/);
      let d = null;
      const m1 = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(P[0] || ""),
        m2 = /^\d{4}-\d{2}-\d{2}$/.test(P[0] || "");
      m1 ? (d = m1[3] + "-" + m1[2].padStart(2, "0") + "-" + m1[1].padStart(2, "0")) : m2 && (d = P[0]);
      const S = P.slice(2)
        .join(",")
        .split(",")
        .map(x => /^(\d+(?:[.,]\d+)?)\s*[xх×*]\s*(\d+)$/i.exec(x.trim()))
        .filter(Boolean)
        .map(x => [Math.round(+x[1].replace(",", ".") * 100) / 100, +x[2]])
        .filter(x => x[0] >= 0 && x[0] <= 1e3 && x[1] >= 1 && x[1] <= 200);
      if (!d || isNaN(z(d).getTime()) || !P[1] || !S.length) {
        bad.push(i + 1);
        return;
      }
      const nm = EXN(P[1]);
      D.has(d) || D.set(d, []);
      const E = D.get(d),
        f = E.find(x => Lw(x[0]) === Lw(nm));
      f ? f[1].push(...S) : E.push([nm, S, 0]);
    });
    let ad = 0,
      du = 0;
    for (const [d, E] of D) {
      const id = "ri" + HS(Lw(t) + "|" + d);
      if (o.reps.some(r => r.id === id)) {
        du++;
        continue;
      }
      E.forEach(e => Yo(e[0]));
      const r = { t: "r", v: 1, c: t, cw: t, sn: 1, off: 1, imp: 1, id, at: z(d).getTime() + 432e5, d, m: 0, e: E };
      (we() && (r.by = we()), o.reps.push(r), An(r), ad++);
    }
    (o.reps.sort((n, c) => c.at - n.at),
      k(ad ? "ok" : "light"),
      A(),
      H(
        '<button class="link" data-a="clrepsc" data-x="' +
          y(t) +
          '" style="margin-bottom:6px">‹ ' +
          a("Отчёты") +
          "</button><h3>" +
          (ad ? "✅ " : "") +
          a("Импортировано тренировок: ") +
          ad +
          "</h3>" +
          (du ? '<p class="muted" style="margin:6px 0 0">' + a("Уже были, пропущены: ") + du + "</p>" : "") +
          (bad.length
            ? '<p class="muted" style="margin:6px 0 0">' + a("Не распознаны строки: ") + bad.slice(0, 30).join(", ") + "</p>"
            : "") +
          '<button class="btn primary wide" style="margin-top:14px" data-a="clrepsc" data-x="' +
          y(t) +
          '">' +
          a("Открыть отчёты") +
          '</button><button class="btn wide" style="margin-top:8px" data-a="clcard" data-x="' +
          y(t) +
          '">' +
          a("Карточка клиента") +
          "</button>",
        "climp",
      ));
  },
  clrepall(t) {
    o.clRepAll = !o.clRepAll;
    const e = w("#sheetBody");
    e && (e.innerHTML = sn(t));
  },
  clshare(t) {
    const e = (o.cl || []).find(s => I(s.n, t)),
      n = Ve(t) || (e && ga(e.u)) || (me(t) && ga(me(t).un)) || "";
    if (n) {
      const s = "https://t.me/" + n;
      try {
        ht && B.openTelegramLink ? B.openTelegramLink(s) : window.open(s);
      } catch {
        window.open(s);
      }
      return;
    }
    ((o._clun = t), H(su(t), "clun"));
  },
  clunsave() {
    const t = o._clun;
    if (!t) return;
    const e = ga(
      String((w("#clun") || {}).value || "")
        .replace(/^.*t\.me\//, "")
        .replace(/^@/, ""),
    );
    if (!e || e.length < 5) {
      w("#clunerr").textContent = a("Впишите username клиента, например @ivan_fit");
      return;
    }
    if (ha() && ha().toLowerCase() === e.toLowerCase()) {
      w("#clunerr").textContent = a("Это ваш username. Впишите username клиента.");
      return;
    }
    (Lo(t, e), k("ok"), G.clcard(t), G.clshare(t));
  },
  clmeas(t) {
    if (!(rt && Object.keys(rt).some(e => I(e, t)))) {
      G.mcadd(t);
      return;
    }
    (W(), (o.tab = "prog"), (o.ptab = "meas"), (o.pwho = t), (o.mwho = t), A(), window.scrollTo(0, 0));
  },
  clreps(t) {
    (W(), (o.tab = "hist"), (o.hf = "c:" + t), (o.hlim = 30), A(), window.scrollTo(0, 0));
  },
  cledit(t) {
    const e = (o.cl || []).find(n => I(n.n, t));
    H(
      "<h3>" +
        y(t) +
        '</h3><label style="display:block;margin-top:10px"><span class="flabel">' +
        a("Имя клиента") +
        '</span><input class="field" id="clrn" maxlength="30" value="' +
        y((e && e.n) || t) +
        '" style="font:500 16px var(--body)"></label><p class="err" id="clerr" style="margin:4px 0 0"></p><label style="display:block;margin-top:10px"><span class="flabel">' +
        a("Контакт или заметка (необязательно)") +
        '</span><input class="field" id="clc" maxlength="60" value="' +
        y((e && e.c) || "") +
        '" placeholder="@username, ' +
        a("цель, телефон…") +
        '" style="font:500 16px var(--body)"></label><button class="btn primary wide" style="margin-top:12px" data-a="cleditsave" data-x="' +
        y(t) +
        '">' +
        a("Сохранить") +
        '</button><button class="btn wide" style="margin-top:8px" data-a="clcard" data-x="' +
        y(t) +
        '">' +
        a("Назад") +
        "</button>",
      "cledit",
    );
  },
  async cleditsave(t) {
    const e = Y((w("#clc") || {}).value, 60),
      N = w("#clrn") ? Y(w("#clrn").value, 30) : t;
    if (!N) {
      w("#clerr") && (w("#clerr").textContent = a("Укажите имя клиента."));
      return;
    }
    if (N !== t) {
      if (!I(N, t) && We().some(s => I(s, N))) {
        w("#clerr") && (w("#clerr").textContent = a("Клиент с таким именем уже есть."));
        return;
      }
      if (_i(N)) {
        w("#clerr") && (w("#clerr").textContent = a("Это ваше имя. Впишите имя клиента."));
        return;
      }
      (await ClMv(t, N), (t = N));
    }
    o.cl = o.cl || [];
    let n = o.cl.find(s => I(s.n, t));
    (n || ((n = { n: t, at: Date.now() }), o.cl.push(n)), (n.c = e), an(), k("ok"), G.clcard(t), A());
  },
  cladd() {
    if (!sc()) return $t("coach", a("Управление клиентами доступно в тарифе «Коуч»."), () => {});
    (H(nu(), "cladd"),
      setTimeout(() => {
        const t = w("#cln");
        t && t.focus();
      }, 250));
  },
  clsave() {
    const t = Y((w("#cln") || {}).value, 30),
      e = Y((w("#clc") || {}).value, 60);
    if (!t) {
      w("#clerr").textContent = a("Укажите имя клиента.");
      return;
    }
    if (We().some(s => I(s, t))) {
      w("#clerr").textContent = a("Клиент с таким именем уже есть.");
      return;
    }
    o.cl = o.cl || [];
    const n = o.cl.find(s => I(s.n, t));
    (n ? ((n.man = 1), e && (n.c = e)) : o.cl.push({ n: t, c: e, at: Date.now(), man: 1 }), an(), k("ok"), A(), G.clcard(t));
  },
  async clcard(t) {
    (await Gn(), await WLg(), PGt(t), (o.confirm = null), w("#sheetBody .cllist") && (o.clFromList = !0), H(sn(t), "clcard"));
    try {
      yn(t) && ht && Ot && Hs(t).catch(ErB);
    } catch {}
  },
  async cldel(t) {
    if (o.confirm !== "cldel" + t) {
      ((o.confirm = "cldel" + t), (w("#sheetBody").innerHTML = sn(t)), k("warn"));
      return;
    }
    ((o.confirm = null), await Gn());
    const DL = (o.cl || []).find(s => I(s.n, t));
    if (!ZapDr(DL)) return tt(a("На телефоне нет места. Освободите память и повторите."));
    /* deleted by the coach: the card must not come back (restore-cards.js) */
    CRdel(
      (o.cl || []).filter(n => I(n.n, t)).flatMap(n => [n.id, ...(n.cx || [])]),
      DL || { n: t },
    );
    ((o.cl = (o.cl || []).filter(n => !I(n.n, t))),
      an(),
      DL && DL.sh && ShDl(DL.sh),
      (o.plans = o.plans.filter(n => !I(n.who, t))),
      jt(),
      CRch(1));
    const e = o.reps.filter(n => I(Qt(n), t));
    if ((e.forEach(n => nt.del("r_" + n.id)), (o.reps = o.reps.filter(n => !e.includes(n))), Gs(), rt)) {
      let n = !1;
      (Object.keys(rt).forEach(s => {
        I(s, t) && (delete rt[s], (n = !0));
      }),
        n && js());
    }
    (((o.mp && o.mp.list) || []).filter(n => I(n.who, t)).forEach(Bo), I(o.pwho, t) && (o.pwho = ""), k("ok"), A(), W());
  },
  clprog(t) {
    (W(), (o.tab = "prog"), (o.ptab = "gr"), (o.pwho = t), (o.gex = null), (o.mgw = null), (o.mwho = t), A(), window.scrollTo(0, 0));
  },
  clgen(t) {
    (W(), (o._gde = 0), (o._gdo = null), (o._why = null));
    const e = fe;
    setTimeout(() => {
      Qa = 1;
      try {
        if ((G.hgenc(), o.gen)) {
          ((o.gen.who = t), (o.gen.lock = t), (o._gsec = ""));
          const n = o.gen,
            M = o._clgm;
          ((o._clgm = null), M && (n.mode = M), (o._gsep = M ? 1 : 0));
          (n.mode === "man" && vl(n),
            (o._gsec = ""),
            (o._gsoM = {}),
            (o._gcalo = null),
            (o._gcuro = null),
            (o._gdo = null),
            H(on(), "gen"));
        }
      } finally {
        Qa = 0;
      }
      (e && rn.push(e), (fe = null), Bs());
    }, 220);
  },
  clgena(t) {
    ((o._clgm = "auto"), G.clgen(t));
  },
  clgenm(t) {
    ((o._clgm = "man"), G.clgen(t));
  },
  ghub() {
    Pt();
    const t = o.gen;
    !t || !t.lock || ((o._gsec = ""), H(fl(t.lock), "ghub"));
  },
  gsecs() {
    (o.gen && document.querySelector("#gwho") && Pt(), (o._gsec = "s"), H(on(), "gen"), (w(".panel").scrollTop = 0));
  },
  gsecp() {
    o.gen && document.querySelector("#gwho") && Pt();
    const t = o.gen;
    (t && t.lock && (t._sd = t.lock), (o._gsec = "p"), H(on(), "gen"), (w(".panel").scrollTop = 0));
  },
  gunlock() {
    (Pt(), o.gen && delete o.gen.lock, (o._gsec = ""), ae());
  },
  clplan(t) {
    (W(),
      setTimeout(() => {
        if ((G.pnew("client"), o.pe)) {
          o.pe.who = t;
          let d = o.pe.date;
          for (let i = 0; d && i < 60 && o.plans.some(p => p.date === d && I(p.who, t)); i++) d = q(dt(z(d), 1));
          (d && (o.pe.date = d), Dt());
        }
      }, 220));
  },
  clmenu(t) {
    W();
    const e = ((o.mp && o.mp.list) || []).find(s => I(s.who, t));
    if (e) {
      ((o.tab = "food"), (o.msel = e.id), A(), window.scrollTo(0, 0));
      return;
    }
    if (!Be(t)) return $t("coach", a("Планы питания для клиентов доступны в тарифе «Коуч»."), () => {});
    const n = ba("m" + Date.now().toString(36), { who: Y(t, 30), name: "" });
    (o.mp.list.push(n), mn(n), (o.tab = "food"), (o.msel = n.id), k("ok"), A(), window.scrollTo(0, 0), setTimeout(() => G.mpkbju(), 220));
  },
  async fcal() {
    const t = new Date();
    ((o.fcal = { y: t.getFullYear(), m: t.getMonth(), sel: mt() }), await rc(), H(Io(), "fcal"));
  },
  async fcm(t) {
    const e = o.fcal;
    if (!e) return;
    if (+t == 0) {
      const i = new Date();
      ((e.y = i.getFullYear()), (e.m = i.getMonth()));
    } else {
      const i = new Date(e.y, e.m + +t, 1);
      if (i > new Date()) return;
      ((e.y = i.getFullYear()), (e.m = i.getMonth()));
    }
    ((e.sel = null), k("light"), await rc());
    const n = w(".panel"),
      s = n ? n.scrollTop : 0;
    FCr();
  },
  fctog() {
    if (!o.fcal) return;
    ((o.fcal.full = !o.fcal.full), k("light"));
    const t = w(".panel"),
      e = t ? t.scrollTop : 0;
    FCr();
    const n = w(".panel");
    n && (n.scrollTop = e);
  },
  fcd(t) {
    if (!o.fcal) return;
    ((o.fcal.sel = o.fcal.sel === t ? null : t), k("light"));
    const e = w(".panel"),
      n = e ? e.scrollTop : 0;
    FCr();
    const s = w(".panel");
    s && (s.scrollTop = n);
  },
  mcd(t) {
    const e = o.fcal;
    if (!e) return;
    ((e.sel = t),
      (o.mday = (z(t).getDay() + 6) % 7),
      t < mt() && FXl(t),
      k("light"),
      A(),
      FNW() && window.scrollTo({ top: 0, behavior: "smooth" }));
  },
  qfood() {
    o.msel = "me";
    const e = o.mp && o.mp.me;
    if (e && [0, 1, 2, 3, 4, 5, 6].some(n => ea(e.d[n] || []).k > 0)) {
      (Jt && W(), (o.tab = "food"), (o.fsec = null), A(), window.scrollTo(0, 0));
      return;
    }
    H(
      "<h3>" +
        a("Питание") +
        "</h3>" +
        GFT((o.mp && o.mp.me) || null) +
        '<button class="bwrow fcalb" style="margin-top:12px" data-a="fcal"><span class="bi">' +
        Rt.c_cal +
        "</span><span><b>" +
        a("Календарь питания") +
        '</b><br><small class="muted">' +
        a("История КБЖУ по дням") +
        '</small></span><span class="go">' +
        a("Открыть") +
        "</span></button>",
      "qfood",
    );
  },
  cmvok(t) {
    for (const p of o.plans) p.who && p.cmf && (!t || I(p.who, t)) && (p.cmfa = 1);
    (jt(), k("light"));
    if (Jt === "clcard" && o._cln) {
      const pn = w(".panel"),
        sc = pn ? pn.scrollTop : 0;
      H(sn(o._cln), "clcard");
      const p2 = w(".panel");
      p2 && (p2.scrollTop = sc);
    } else A();
  },
  clqtrain(t) {
    const nm = String(t || "");
    let e = null;
    try {
      e = ml(nm);
    } catch {}
    const n = (i, l, r, c) => QT(i, y(nm), l, r, c);
    H(
      "<h3>" +
        a("Программа тренировок") +
        '</h3><p class="muted" style="margin:4px 0 12px">' +
        a("Для клиента") +
        ": <b>" +
        y(nm) +
        '</b></p><div class="qmenu qgrid clq">' +
        n("clgena", Rt.c_spark, a("Million составит"), a("по данным клиента")) +
        n("clgenm", Rt.c_wk, a("Составлю сам"), e && e.tpl ? TrN(e.tpl.length) + " · " + a("изменить") : a("своя программа")) +
        '</div><div class="qth"><p><b>' +
        a("Million составит") +
        "</b> — " +
        a(
          "введите данные клиента (вес, цель, дни), и Million подберёт упражнения, подходы и стартовые веса — по отчётам клиента, если они есть.",
        ) +
        "</p><p><b>" +
        a("Составлю сам") +
        "</b> — " +
        a("вы сами выбираете упражнения на каждый день. В каждом упражнении видно результат клиента в прошлый раз.") +
        "</p></div>",
      "clqtrain",
    );
  },
  qtrain() {
    if (!de("lite")) return $t("lite", a("Свои планы тренировок доступны в тарифе «Лайт» или «Коуч»."), () => {});
    const e = ml(null),
      n = (i, l, r, c, p) => QT("gopen2", i, l, r, c);
    H(
      "<h3>" +
        a("Программа тренировок") +
        '</h3><div class="qmenu qgrid clq">' +
        n("auto", Rt.c_spark, a("Million составит"), a("по вашим данным")) +
        n("man", Rt.c_wk, a("Составлю сам"), e ? TrN(e.tpl.length) + " · " + a("изменить") : a("своя программа")) +
        '</div><div class="qth"><p><b>' +
        a("Million составит") +
        "</b> — " +
        a(
          "ответьте на несколько вопросов (вес, цель, дни), и Million подберёт упражнения, подходы и стартовые веса. Лучший выбор для первых тренировок.",
        ) +
        "</p><p><b>" +
        a("Составлю сам") +
        "</b> — " +
        a("вы сами выбираете упражнения на каждый день. Для тех, кто уже знает, что делать.") +
        "</p></div>",
      "qtrain",
    );
  },
  mcol(t) {
    const e = Vt(),
      f = +t;
    if (!e || isNaN(f)) return;
    let j = {};
    try {
      j = JSON.parse(localStorage.getItem("tb_mcol") || "{}") || {};
    } catch {}
    const K = MCk(e),
      L = MCo(e).slice();
    j[K] = L.includes(f) ? L.filter(x => x !== f) : L.concat(f);
    try {
      localStorage.setItem("tb_mcol", JSON.stringify(j));
    } catch {}
    (k("light"), A());
  },
  gmfold(t) {
    if (t != null && t !== "" && (t === "1") === GF()) return;
    const p = w(".panel"),
      y = p ? p.scrollTop : 0;
    try {
      localStorage.setItem("tb_gmfold", GF() ? "" : "1");
    } catch {}
    (k("light"), ae());
    const q = w(".panel");
    q && (q.scrollTop = y);
  },
  gopen2(t) {
    G.genopen();
    if (!o.gen) return;
    (Pt(), (o.gen.mode = t === "man" ? "man" : "auto"), (o._gsep = 1), ae());
  },
  hday(t) {
    ((o.hf = "me"),
      (o.mOff = (() => {
        const d = z(t),
          n = new Date();
        return (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth();
      })()),
      (o.mSel = t),
      (o.tab = "hist"),
      k("light"),
      A(),
      window.scrollTo(0, 0),
      gDay());
  },
};
function Wl(t) {
  return (
    a('<h3>Килограммы и фунты</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">1 кг = 2,2046 lb · 1 lb = 0,4536 кг</p>') +
    a('<div class="conv2"><label><span class="flabel">Килограммы</span><input class="field" id="ckg" inputmode="decimal" value="') +
    Fn(t) +
    '" autocomplete="off"></label>' +
    a('<span class="eq">=</span><label><span class="flabel">Фунты (lb)</span><input class="field" id="clb" inputmode="decimal" value="') +
    Fn(t * Gt) +
    '" autocomplete="off"></label></div>' +
    (o._convX != null && o.act && o.ex[o._convX]
      ? (() => {
          const e = o._convX,
            n = Xt(e) || o.unit || "kg";
          return (
            '<h2 style="margin-top:20px">' +
            a("Для этого упражнения") +
            '</h2><p class="muted" style="font-size:13px;margin:-4px 2px 8px">' +
            y(o.ex[e]) +
            " — " +
            a("другие упражнения не меняются") +
            '</p><div class="seg two"><button data-a="exunit" data-x="' +
            e +
            ':kg" aria-pressed="' +
            (n !== "lb") +
            '"><b>' +
            a("Килограммы") +
            '</b></button><button data-a="exunit" data-x="' +
            e +
            ':lb" aria-pressed="' +
            (n === "lb") +
            '"><b>' +
            a("Фунты") +
            "</b></button></div>"
          );
        })()
      : "") +
    a('<h2 style="margin-top:20px">Показывать вес в приложении</h2><div class="seg two">') +
    '<button data-a="unit" data-x="kg" aria-pressed="' +
    !qt() +
    a('"><b>Килограммы</b><small>шаг 2,5 кг, гриф 20 кг</small></button>') +
    '<button data-a="unit" data-x="lb" aria-pressed="' +
    qt() +
    a('"><b>Фунты</b><small>шаг 5 lb, гриф 45 lb</small></button></div>') +
    a(
      '<p class="muted" style="font-size:12px;margin:12px 2px 0">Тренировки хранятся в килограммах. При переключении меняется только отображение, старые записи не теряются.</p>',
    ) +
    a('<button class="btn primary wide" style="margin-top:16px" data-a="close">Готово</button>')
  );
}
function kd() {
  const t = o._met || o.met,
    e = o._bw != null ? o._bw : o.bw ? Math.round(BwR(o.bw) * 10) / 10 : "",
    n = [
      [3.5, a("Лёгкая"), a("много отдыха, тренажёры")],
      [5, a("Средняя"), a("обычная силовая")],
      [6, a("Высокая"), a("тяжёлые веса, короткий отдых")],
    ];
  return (
    a(
      '<h3>Калории</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">Приложение оценит расход за тренировку по вашему весу, длительности и интенсивности.</p>',
    ) +
    a('<label class="flabel" for="bw">Ваш вес, ') +
    Z() +
    '</label><input class="field" id="bw" inputmode="decimal" value="' +
    y(e) +
    a('" placeholder="Например, 75" autocomplete="off"><div class="err" id="bwerr"></div>') +
    a('<h2 style="margin-top:12px">Обычная интенсивность</h2><div class="seg">') +
    n
      .map(
        ([s, i, l]) =>
          '<button data-a="met" data-x="' + s + '" aria-pressed="' + (t === s) + '"><b>' + i + "</b><small>" + l + "</small></button>",
      )
      .join("") +
    "</div>" +
    a('<button class="btn primary wide" style="margin-top:16px" data-a="savecal">Сохранить</button>') +
    a(
      '<p class="muted" style="font-size:12px;margin:12px 2px 0">Расчёт: MET × вес тела × время тренировки. MET для силовых тренировок: 3,5, 5 и 6 (Compendium of Physical Activities). Это оценка, погрешность 20–30%. Точнее считают часы или пульсометр.</p>',
    )
  );
}
function Md() {
  const t = o.act ? o.act.order : [],
    e = new Set(),
    n = o.ex
      .map((i, l) => [i, l])
      .filter(([i, l]) => {
        const r = Re(i);
        return !i || t.includes(l) || e.has(r) ? !1 : (e.add(r), !0);
      });
  let s =
    '<h3 style="margin-bottom:6px">' +
    a("Добавить упражнение") +
    '</h3><button class="link" style="margin:0 0 10px;font-size:13.5px" data-a="exfix">✏️ ' +
    a("Исправить названия упражнений") +
    '</button><div class="newex"><input id="newex" maxlength="80" placeholder="' +
    a("Название, например «Жим лёжа»") +
    '" autocomplete="off"><button class="btn primary" data-a="newex">' +
    a("Добавить") +
    "</button></div>";
  if (n.length) {
    s += a('<h2>Ваши упражнения</h2><div class="exlist">');
    for (const [i, l] of n) {
      const r = Nn(l);
      s +=
        '<button data-a="pick" data-x="' +
        l +
        '">' +
        y(i) +
        (r ? "<span>" + Nt(r[1]) + " " + Z() + " × " + r[2] + "</span>" : "") +
        "</button>";
    }
    s += "</div>";
  }
  return s;
}
