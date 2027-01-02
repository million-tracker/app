const G = {
  tab(t) {
    if (
      ((rn.length = 0),
      (fe = null),
      (o.tab = t),
      t === "food" && ((o.msel = "me"), (o.fsec = null)),
      t === "prog" && ((o.pwho = ""), (o.mwho = null)),
      t === "lab" && ((o.lwho = ""), (o.lsec = o.lsec || "st")),
      t === "hist" && o.hf !== "me")
    ) {
      o.hf = "me";
      try {
        localStorage.setItem("tb_hf", "me");
      } catch {}
    }
    ((o.confirm = null), (o.calHint = !1), t === "hist" && ((o.weekOff = 0), (o.day = null)), A(), window.scrollTo(0, 0));
  },
  wkprev() {
    (o.weekOff--, (o.day = null), k(), A());
  },
  wknext() {
    o.weekOff < 0 && (o.weekOff++, (o.day = null), k(), A());
  },
  day(t) {
    ((o.day = +t), k(), A());
  },
  lang() {
    H(xu(), "lang");
  },
  tiers() {
    H(to(), "tiers");
  },
  async buy(t, e) {
    const n = w("#payerr");
    if ((n && (n.textContent = ""), !ht || !Ot)) {
      n && (n.textContent = a("Оплата работает только внутри Telegram."));
      return;
    }
    e && ((e.disabled = !0), (e.textContent = a("Открываем оплату…")));
    try {
      const s = await _t("/api/invoice", { plan: t });
      if (!s.link) throw 0;
      B.openInvoice(s.link, async i => {
        if (i === "paid") {
          (k("ok"), n && (n.textContent = a("Оплата прошла, включаем тариф…")));
          for (let l = 0; l < 8 && (await new Promise(r => setTimeout(r, 2e3)), await Zs(), !(K[t] * 1e3 > Date.now())); l++);
          (W(), A(), H(to(), "tiers"));
        } else
          (e && ((e.disabled = !1), (e.textContent = a("Оформить за") + " " + (K.prices || {})[t] + " ⭐")),
            i === "failed" && n && (n.textContent = a("Оплата не прошла. Попробуйте ещё раз.")));
      });
    } catch {
      if ((await Zs(), K[t] * 1e3 > Date.now() || (t === "lite" && K.coach * 1e3 > Date.now()))) {
        (W(), A(), H(to(), "tiers"));
        return;
      }
      (e && ((e.disabled = !1), (e.textContent = a("Оформить за") + " " + (K.prices || {})[t] + " ⭐")),
        n && (n.textContent = a("Не удалось связаться с сервером оплаты. Проверьте интернет и попробуйте ещё раз.")));
    }
  },
  brand() {
    const t = document.documentElement.getAttribute("data-brand") || "gold";
    H(
      "<h3>" +
        a("Стиль оформления") +
        '</h3><div class="brandopt">' +
        Ei.filter(([e]) => e !== "matrix" || K.owner)
          .map(
            ([e, n, s]) =>
              '<button data-a="setbrand" data-x="' +
              e +
              '" aria-pressed="' +
              (t === e) +
              '"><i style="background:' +
              s +
              '"></i>' +
              a(n) +
              "</button>",
          )
          .join("") +
        "</div>",
      "brand",
    );
  },
  setbrand(t) {
    if (!(t === "matrix" && !K.owner)) {
      window.__setBrand(t);
      try {
        const e = ip();
        e && e.setItem("tb_brand", t);
      } catch {}
      (fi(), vo(), k("ok"), W(), A());
    }
  },
  setlang(t) {
    if (t === Q) {
      W();
      return;
    }
    try {
      localStorage.setItem("tb_lang", t);
    } catch {}
    ((o.lang = t), In(), k("ok"), setTimeout(() => location.reload(), 150));
  },
  pemode(t) {
    o.pe &&
      (Et(),
      (o.pe._m = t === "man" ? "man" : "auto"),
      k("light"),
      Dt(),
      t === "man" &&
        setTimeout(() => {
          const e = w('#sheetBody [data-a="ppick"]');
          e && Ja(e);
        }, 60));
  },
  pmus(t) {
    if (!o.pe) return;
    Et();
    const e = o.pe._mg || (o.pe._mg = []),
      n = e.indexOf(t);
    (n < 0 ? e.push(t) : e.splice(n, 1), k("light"));
    const s = w(".panel") ? w(".panel").scrollTop : 0;
    Dt();
    const i = w(".panel");
    i && (i.scrollTop = s);
  },
  pmgo() {
    if (!o.pe || !(o.pe._mg || []).length) return;
    const t = Vu(o.pe._mg);
    if (!t) return;
    Ua.__mg = t;
    const e = t[0][0];
    (G.pone("__mg"), o.pe && o.pe.name === e.slice(0, 40) && (o.pe.name = e.slice(0, 40)), delete o.pe._mg, Dt());
  },
  pone(t) {
    if (!Ua[t] || !o.pe) return;
    Et();
    const e = o.pe,
      n = e.who != null;
    let s = {};
    try {
      s = JSON.parse(localStorage.getItem("tb_gen") || "{}");
    } catch {}
    const i = Object.assign(
      {
        goal: "mass",
        sex: "m",
        lvl: 1,
        home: !1,
        age: "",
        h: "",
        w: !n && o.bw ? String(Math.round(o.bw)) : "",
        act: 1,
        health: [],
        note: "",
      },
      n ? {} : s,
      { _one: t, days: 1, wd: [0], weeks: 1, msl: 0, split: "", cyc: n ? "" : s.cyc },
    );
    n && ((i.who = e.who || "?"), (i.sex = /^w/.test(t) ? "f" : "m"));
    let l = [];
    try {
      l = Ec(i);
    } catch {}
    const r = l.find(c => !c.cardio);
    r &&
      (t === "__mg" && (r.items = r.items.filter(c => !/^(Кардио|Кардіо|Cardio)/.test(c.name))),
      (e.items = r.items.map(c => {
        let p = o.ex.findIndex(u => u.toLowerCase() === c.name.toLowerCase());
        p < 0 && (o.ex.push(c.name), (p = o.ex.length - 1));
        const d = { x: p, s: c.s };
        return (c.c && (d.c = c.c), c.ss && (d.ss = 1), d);
      })),
      e.name || (e.name = r.name),
      He(),
      k("ok"),
      Dt(),
      setTimeout(() => {
        const c = w("#sheetBody .stack .pitem") || w("#sheetBody h2:nth-of-type(2)");
        c && Ja(c);
      }, 60));
  },
  pmode(t) {
    if (t !== "auto") return;
    Et();
    const e = !o.pe || o.pe.who == null,
      n = (o.pe && o.pe.who) || "";
    if ((k("light"), W(), e)) {
      setTimeout(() => G.genopen(), 220);
      return;
    }
    setTimeout(() => {
      if ((G.hgenc(), o.gen)) {
        (Pt(), (o.gen.mode = "auto"), (o.gen.who = n));
        const s = w("#gwho");
        (s && (s.value = n), ln(), ae());
      }
    }, 220);
  },
  pewho(t) {
    if (t !== "me" && !Se()) return $t("coach", a("Планы для клиентов доступны в тарифе «Коуч»."), () => {});
    (Et(), t === "me" ? delete o.pe.who : o.pe.who == null && (o.pe.who = ""), PeP(), k(), Dt());
  },
  pwhopick(t) {
    (Et(), (o.pe.who = t), PeP(), Dt());
  },
  lwtog(t, e) {
    const i = e && e.closest(".lwi");
    (i && i.classList.toggle("on"), k("light"));
  },
  lwuse(t) {
    const [g, kk] = [t.slice(0, 1), t.slice(2)],
      who = g === "p" ? (o.pe && o.pe.who) || "" : (o.gen && o.gen.who) || "",
      { L } = (g === "p" ? o.pe && o.pe.who != null : o.gen && o.gen.who != null) && !who ? { L: [] } : LWd(who),
      w = kk === "all" ? L[0] : L.find(z => z.k === kk);
    if (!w) return;
    const items = w.ex.map(e => {
      let x = o.ex.findIndex(n => ExK(n) === ExK(e.n));
      x < 0 && (o.ex.push(e.n), (x = o.ex.length - 1));
      const sets = e.s.map(z => (z[2] ? [z[0], z[1], z[2] === 2 ? 2 : 1] : [z[0], z[1]]));
      return { x, s: sets.length ? SoT(sets) : [[0, 10]] };
    });
    if (g === "p") {
      if (!o.pe) return;
      (Et(), (o.pe.items = items), o.pe.name || (o.pe.name = w.n || ""), k("ok"), Dt(), tt(a("Взято за основу: ") + E(w.d)));
    } else {
      Pt();
      const e = o.gen,
        mk = z =>
          z.ex.map(x => {
            let j = o.ex.findIndex(n => Re(n) === Re(x.n));
            j < 0 && (o.ex.push(x.n), (j = o.ex.length - 1));
            const ss = x.s.map(q => (q[2] ? [q[0], q[1], q[2] === 2 ? 2 : 1] : [q[0], q[1]]));
            return { x: j, s: ss.length ? SoT(ss) : [[0, 10]], src: { d: z.d }, aw: 1 };
          });
      if (kk === "all") {
        const A2 = L.slice()
          .sort((x, y) => (x.d < y.d ? -1 : 1))
          .slice(0, 12);
        ((e.msp = "my"), (e.msl = A2.length));
        const M = Je(e);
        (A2.forEach((z, i) => {
          ((M[i].pi = mk(z)), (M[i].n = Y(z.n || a("Тренировка") + " " + (i + 1), 60)), (M[i].mg = MgL(M[i].pi)), delete M[i]._an);
        }),
          ln(),
          k("ok"),
          H(on(), "gen"),
          tt(a("Взята вся неделя: ") + TrN(A2.length)));
        return;
      }
      let M = Je(e),
        i = M.findIndex(m => !m.pi || !m.pi.length);
      if (i < 0) {
        if (M.length >= 12) {
          tt(a("Уже 12 тренировок — удалите одну, чтобы добавить"));
          return;
        }
        ((e.msp = "my"), (e.msl = M.length + 1), (M = Je(e)), (i = M.length - 1));
      }
      (items.forEach(it => {
        ((it.src = { d: w.d }), (it.aw = 1));
      }),
        (M[i].pi = items),
        (M[i].n = Y(w.n || M[i].n || "", 60)),
        (M[i].mg = MgL(items)),
        delete M[i]._an,
        ln(),
        k("ok"),
        H(on(), "gen"),
        tt(a("Взято за основу: ") + E(w.d) + " → " + (M[i].n || a("Тренировка") + " " + (i + 1))));
    }
  },
  async psend(t) {
    const e = o.plans.find(s => s.id === t);
    if (!e) return;
    if (!Be(e.who)) return $t("coach", a("Отправлять планы клиентам можно в тарифе «Коуч»."), () => {});
    Ot &&
      ht &&
      e.who &&
      (H(
        "<h3>" + a("Готовим ссылку…") + '</h3><p class="muted">' + a("Сохраняем план на сервере, чтобы ссылка была короткой.") + "</p>",
        "wait",
      ),
      Wi(e),
      await JPw(e.who, [e]));
    const n = await Xr(e);
    if (Ot && ht) {
      H(
        "<h3>" + a("Готовим ссылку…") + '</h3><p class="muted">' + a("Сохраняем план на сервере, чтобы ссылка была короткой.") + "</p>",
        "wait",
      );
      const s =
        n.length <= 512
          ? await Promise.race([
              _t("/api/mplan/put", { plan: { k: "w", w: n } })
                .then(i => i && i.id)
                .catch(() => null),
              new Promise(i => setTimeout(() => i(null), 4e3)),
            ])
          : await fs({ k: "w", w: n });
      if (s) {
        const hl = LkA(e).length;
        (LkO(e),
          (e.sid = s),
          jt(),
          hl && Qs(e, 1),
          Qi(
            e.who,
            o.plans
              .filter(i => I(i.who, e.who) && (i.sid || i.wsid || i.id === e.id))
              .map(i => i.date)
              .sort()
              .pop() || e.date,
          ),
          (o._send = { id: t, code: n, link: Ye("s" + s) }));
        if (await IbS(e.who, "s" + s)) ((o._send.dv = 1), (e.sent = Date.now()), delete e.chg, jt(), A());
        H(Ji(e, o._send.link), "send");
        return;
      }
      if (n.length <= 512) {
        ((o._send = { id: t, code: n, link: Ye(n) }), H(Ji(e, o._send.link), "send"));
        return;
      }
      H(
        "<h3>" +
          a("Нет связи с сервером") +
          '</h3><p class="muted">' +
          a("План большой и отправляется через сервер, но он сейчас не ответил. Проверьте интернет и попробуйте ещё раз.") +
          '</p><button class="btn primary wide" style="margin-top:14px" data-a="psend" data-x="' +
          y(t) +
          '">' +
          a("Попробовать ещё раз") +
          "</button>",
        "err",
      );
      return;
    }
    if (n.length > 512) {
      H(
        a(
          '<h3>План не помещается в ссылку</h3><p class="muted">Telegram ограничивает длину ссылки. Сократите комментарии или названия упражнений, либо разделите план на два дня.</p><button class="btn wide" data-a="close">Понятно</button>',
        ),
        "err",
      );
      return;
    }
    ((o._send = { id: t, code: n, link: Ye(n) }), H(Ji(e, o._send.link), "send"));
  },
  sendtg() {
    const t = o._send,
      e = t && o.plans.find(n => n.id === t.id);
    e &&
      ($e(
        t.link,
        a("Тренировка на ") + La(e.date) + ": «" + (e.name || a("Тренировка")) + a("». Нажмите на ссылку, чтобы добавить её в приложение."),
      ),
      (e.sent = Date.now()),
      delete e.chg,
      jt(),
      W(),
      A());
  },
  copylink(t, e) {
    const n = o._send;
    if (!n) return;
    ms(n.link, "#linkbox", e);
    const s = o.plans.find(i => i.id === n.id);
    s && ((s.sent = Date.now()), delete s.chg, jt(), A());
  },
  async rprev() {
    const t = o._send;
    if (!t) return;
    const e = await Xs(t.code);
    e && H(Xi(e, !0), "prev");
  },
  rcpick(t) {
    const e = w("#rcn");
    (e && (e.value = t), Ps());
  },
  raccc() {
    const t = o._recv;
    if (!t) return;
    let e = Y((w("#rcn") || {}).value, 30);
    if (!e) {
      w("#rcerr").textContent = a("Укажите имя клиента.");
      return;
    }
    e = je().find(l => I(l, e)) || e;
    const n = t.o,
      s = n.i.map(([l, r, c, p]) => {
        let d = o.ex.findIndex(h => h.toLowerCase() === l.toLowerCase());
        d < 0 && (o.ex.push(l), (d = o.ex.length - 1));
        const u = { x: d, s: r };
        return (c && (u.c = c), p === 1 && (u.ss = 1), u);
      });
    (s.forEach(Co), He(), I(n.c, e) || PCw({ items: s }, e), (o.cl = o.cl || []), CiMk(e, 1), an());
    const i = o.plans.find(l => l.rh === t.h && I(l.who, e));
    (i
      ? i.done || ((i.items = s), (i.date = n.d), (i.name = n.n || ""))
      : o.plans.push({
          id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
          date: n.d,
          name: n.n || "",
          items: s,
          who: e,
          rh: t.h,
        }),
      o.plans.sort((l, r) => (l.date < r.date ? -1 : 1)),
      jt(),
      (o.seen = [t.h, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      (o._recv = null),
      k("ok"),
      W(),
      (o.home = "coach"),
      (o.tab = "train"),
      A(),
      tt(a("План сохранён: ") + e),
      G.clcard(e));
  },
  ntopen(t) {
    const n = NTF.find(x => x.k === t);
    if (!n) return;
    NtHp("light");
    if (n.t === "m") {
      (W(), (o.home = "me"), (o.tab = "food"), (o.msel = "me"), (o.fsec = null), (o.mday = ta()), A(), window.scrollTo(0, 0));
      return;
    }
    if (n.t === "g" || n.t === "mg") {
      const c = (o.cl || []).find(x => I(x.n, n.n));
      if (!c) return tt(NtT(["Клиента нет в списке", "Клієнта немає в списку", "The client is not in your list"]));
      ((o.home = "coach"), A(), G.clcard(c.n));
      return;
    }
    const P = (n.ids || []).filter(i => o.plans.some(p => p.id === i && !p.who));
    P.length === 1 ? G.pview(P[0]) : H(NtS(n), "ntf");
  },
  srvopen(t) {
    const z = SRV.find(x => x.c === t);
    z && (NtHp("light"), H(SrvV(z), "srvr"));
  },
  srvgo(t) {
    const z = SRV.find(x => x.c === t);
    if (!z) return W();
    let n = 0;
    for (const [id, d] of z.L) {
      const p = o.plans.find(x => x.id === id && x.who && I(x.who, z.who) && LkA(x).includes(t) && !x.done && x.st !== "done");
      p && /^\d{4}-\d{2}-\d{2}$/.test(d) && p.date !== d && ((p.date = d), delete p.cmf, MbDt(p), n++);
    }
    (SrvD(t, z.at), o.plans.sort((x, v) => (x.date < v.date ? -1 : 1)), jt(), NtHp("ok"), W(), A(), tt(a("Даты восстановлены: ") + TrN(n)));
  },
  srvno(t) {
    const z = SRV.find(x => x.c === t);
    (z && SrvD(t, z.at), NtHp("light"), Jt === "srvr" && !w("#sheet").hidden && W(), A());
  },
  ntclose(t) {
    const n = NTF.find(x => x.k === t);
    if (!n) return;
    ((n.x = Date.now()), NtSv(), NtHp("light"), A());
  },
  ibshare() {
    const t = o._ibl;
    t && $e(t.l, t.t);
  },
  rdback() {
    const R = o._rdR;
    if (!R) return;
    const rc = R.t.sid ? (R.k === "w" ? "w" : "s") + R.t.sid : "",
      ids = (R.k === "w" ? R.t.list : [R.t.o]).map(d => String(d.id || ""));
    ((RDL = RDL.filter(x => !(x[0] === rc && ids.includes(x[1])))), RdSv(), (o._rdR = null), W(), RcAuto(R.k, R.t, 1, 1));
  },
  racc() {
    const t = o._recv;
    t &&
      (ec(t.o, t.sid ? { sid: t.sid, sat: o._sat || 0 } : null),
      o.plans.sort((e, n) => (e.date < n.date ? -1 : 1)),
      jt(),
      (o.seen = [t.h, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      (o._recv = null),
      k("ok"),
      W(),
      EmX(),
      (o.tab = "train"),
      A(),
      RcF(a("План добавлен")));
  },
  racw() {
    const t = o._recvW;
    t &&
      (RcD(t),
      t.list.forEach(e => ec(e, t.sid ? { wsid: t.sid, sat: t.at || 0 } : null)),
      o.plans.sort((e, n) => (e.date < n.date ? -1 : 1)),
      jt(),
      (o.seen = [t.h, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      (o._recvW = null),
      k("ok"),
      W(),
      EmX(),
      (o.tab = "train"),
      A(),
      RcF(a("Тренировки добавлены")));
  },
  async wksend(t) {
    if (!Be(t.slice(0, t.lastIndexOf("|")))) return $t("coach", a("Отправлять планы клиентам можно в тарифе «Коуч»."), () => {});
    const e = t.slice(0, t.lastIndexOf("|")),
      n = t.slice(t.lastIndexOf("|") + 1),
      s = String(e).trim()
        ? o.plans.filter(d => I(d.who, e) && !d.done && da(d.date) === n).sort((d, u) => (d.date < u.date ? -1 : 1))
        : [];
    if (!s.length) return;
    if (!Ot || !ht) {
      H(
        "<h3>" +
          a("Отправить неделю") +
          '</h3><p class="muted">' +
          a("Неделя целиком передаётся через сервер. Откройте приложение в Telegram и попробуйте ещё раз.") +
          '</p><button class="btn wide" data-a="close">' +
          a("Понятно") +
          "</button>",
        "err",
      );
      return;
    }
    H("<h3>" + a("Готовим ссылку…") + "</h3>", "wait");
    (s.forEach(Wi), await JPw(e, s));
    const i = "W" + (await Zn(Object.assign({ v: 1, c: we(), wk: s.map(Wi) }, PDCo(e)))),
      l = await fs({ k: "w", w: i });
    if (
      (l &&
        Qi(
          e,
          o.plans
            .filter(d => I(d.who, e) && (d.sid || d.wsid))
            .map(d => d.date)
            .concat(s.map(d => d.date))
            .sort()
            .pop(),
        ),
      !l)
    ) {
      H(
        "<h3>" +
          a("Нет связи с сервером") +
          '</h3><p class="muted">' +
          a("Сервер не ответил. Проверьте интернет и попробуйте ещё раз.") +
          '</p><button class="btn primary wide" style="margin-top:14px" data-a="wksend" data-x="' +
          y(t) +
          '">' +
          a("Попробовать ещё раз") +
          "</button>",
        "err",
      );
      return;
    }
    const r = z(n),
      c = dt(r, 6),
      p = r.getDate() + (r.getMonth() !== c.getMonth() ? " " + ie[r.getMonth()] : "") + "–" + c.getDate() + " " + ie[c.getMonth()];
    ((() => {
      const OL = s.filter(d => LkA(d).length);
      (s.forEach(d => {
        (LkO(d), (d.sent = Date.now()), delete d.chg, (d.wsid = l));
      }),
        OL.length && Qs(OL[0], 1, OL));
    })(),
      jt());
    const TX =
      a("Тренировки на неделю") + " " + p + ": " + s.length + TrS(a(" трен. Нажмите на ссылку, чтобы добавить их в приложение."), s.length);
    o._ibl = { l: Ye("x" + l), t: TX };
    if (await IbS(e, "x" + l)) {
      (A(),
        H(
          "<h3>" +
            a("Отправить неделю") +
            '</h3><p class="muted" style="margin:6px 0 0">' +
            y(e) +
            " · " +
            p +
            " · " +
            TrN(s.length) +
            "</p>" +
            IbOk(e) +
            '<button class="btn wide" style="margin-top:14px" data-a="ibshare">' +
            NtT(["Отправить ссылку тоже", "Надіслати також посилання", "Send the link too"]) +
            '</button><button class="btn primary wide" style="margin-top:8px" data-a="close">' +
            a("Закрыть") +
            "</button>",
          "ibdone",
        ));
      return;
    }
    (W(), A(), $e(o._ibl.l, TX));
  },
  async report(t) {
    const e = o.hist.find(d => d.id === t);
    if (!e) return;
    let n = "r" + (await Zn(Qr(e))),
      s = n.length <= 512;
    if (Ot && ht) {
      const d = s
        ? await Promise.race([
            _t("/api/mplan/put", { plan: { k: "r", r: n } })
              .then(u => u && u.id)
              .catch(() => null),
            new Promise(u => setTimeout(() => u(null), 4e3)),
          ])
        : await fs({ k: "r", r: n });
      d && ((n = "q" + d), (s = !0));
    }
    const i = s ? Ye(n) : "https://t.me/" + Yn,
      l = mu(e),
      r = l
        .split(
          `
`,
        )
        .filter(Boolean),
      c =
        r[0] +
        `
` +
        r.slice(-2).join(`
`),
      p = s
        ? c +
          a(`

Нажмите на ссылку, чтобы открыть отчёт в приложении.`)
        : l.length > 3300
          ? l.slice(0, 3300) + "…"
          : l;
    if (ht) {
      $e(i, p);
      return;
    }
    ((o._rep =
      (s
        ? l +
          a(`

Нажмите на ссылку, чтобы открыть отчёт в приложении.`)
        : l) +
      (s
        ? `
` + i
        : "")),
      (o._repCode = s ? n : null),
      H(
        a(
          '<h3>Отчёт для тренера</h3><textarea class="linkbox" id="repbox" rows="10" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">',
        ) +
          y(o._rep) +
          "</textarea>" +
          a('<div class="btnrow" style="margin-top:10px"><button class="btn primary" data-a="copyrep">Скопировать</button>') +
          (s ? a('<button class="btn" data-a="rprevR">Как увидит тренер</button>') : "") +
          "</div>" +
          a(
            '<p class="note">В Telegram эта кнопка сразу откроет выбор чата с тренером. Тренер нажмёт на ссылку, и отчёт сохранится в его приложении.</p>',
          ),
        "rep",
      ));
  },
  async rprevR() {
    if (!o._repCode) return;
    const t = await Yi(o._repCode);
    t && H(Ba(t, "prev"), "prev");
  },
  racR() {
    const t = o._recvR;
    if (!t) return;
    if (t.o.un && ha() && String(t.o.un).replace(/^@/, "").toLowerCase() === ha().toLowerCase()) {
      ((o._recvR = null),
        H(
          "<h3>" +
            a("Это ваш отчёт") +
            '</h3><p class="muted">' +
            a("Его видит ваш тренер. Свои тренировки не сохраняются как отчёт клиента.") +
            '</p><button class="btn wide" data-a="close">' +
            a("Закрыть") +
            "</button>",
          "err",
        ));
      return;
    }
    if (!Be(t.o.c)) return $t("coach", a("Сохранять отчёты клиентов можно в тарифе «Коуч»."), () => {});
    const e = l => (l.e || []).map(r => r[0]).join("|"),
      qn = Qt(t.o),
      n = o.reps.find(l => l.d === t.o.d && e(l) === e(t.o) && I(Qt(l), qn) && (l.sk || (+l.m || 0) == (+t.o.m || 0)));
    let s;
    n && !n.sk
      ? (s = n)
      : n
        ? ((s = Object.assign(n, t.o, { id: n.id, at: n.at, sk: n.sk, sn: 1 })), An(s))
        : ((s = Object.assign({}, t.o, { id: "r" + Date.now().toString(36), at: Date.now(), sn: 1 })), o.reps.unshift(s), An(s));
    const i = s.pid && o.plans.find(l => l.id === s.pid && l.who);
    i && ((i.done = s.id), jt(), i.who && i.who !== s.c && ((s.cw = i.who), An(s)));
    {
      const kc = s.ci && CiFi(s.ci);
      kc && !I(s.cw, kc.n) && ((s.cw = kc.n), An(s));
    }
    (Lo(s.cw || s.c, s.un),
      Ml(),
      (o.seen = [t.h, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      (o._recvR = null),
      k("ok"),
      (o.tab = "train"),
      A(),
      (o.confirm = null),
      H(Ba(s, "saved"), "rep:" + s.id));
  },
  ropen(t) {
    const e = o.reps.find(n => n.id === t);
    e && ((o.confirm = null), e.sn || ((e.sn = 1), An(e), A()), H(Ba(e, "saved"), "rep:" + t));
  },
  rdel(t) {
    const e = o.reps.find(n => n.id === t);
    if (e) {
      if (o.confirm !== "rdel") {
        ((o.confirm = "rdel"), (w("#sheetBody").innerHTML = Ba(e, "saved")));
        return;
      }
      ((o.reps = o.reps.filter(n => n.id !== t)),
        nt.del("r_" + t),
        Gs(),
        o.plans.forEach(n => {
          n.done === t && delete n.done;
        }),
        jt(),
        W(),
        A());
    }
  },
  copyrep(t, e) {
    ms(o._rep || "", "#repbox", e);
  },
  wkmove(t) {
    const e = o.hist.find(n => n.id === t);
    if (e) {
      if (!de("lite")) return $t("lite", a("Планировать тренировки можно в тарифе «Лайт» или «Коуч»."), () => {});
      ((o.pe = { id: null, date: np(e), name: e.pname || "", items: Hg(e), srcw: e.id }), (o.confirm = null), k(), H(Un(), "plan"));
    }
  },
  pedraft() {
    const t = Xl();
    t && ((o.pe = t.pe), SoU(t.pe.items, t.so), (o.confirm = null), H(Un(), "plan"));
  },
  pedraftx() {
    (Fs(), A());
  },
  genendh(t) {
    (KbS("tb_genx", t), k("light"), A());
  },
  subh() {
    (KbS("tb_subx", mt()), k("light"), A());
  },
  pedrafth() {
    const t = Xl();
    (t && KbS("tb_pedx", t.at), k("light"), A());
  },
  pnew(t) {
    const e = t === "client";
    if (!de(e ? "coach" : "lite"))
      return $t(
        e ? "coach" : "lite",
        a(e ? "Планы для клиентов доступны в тарифе «Коуч»." : "Планировать тренировки можно в тарифе «Лайт» или «Коуч»."),
        () => {},
      );
    ((o.pe = { id: null, date: (!e && t) || q(dt(new Date(), 1)), name: "", items: [] }),
      e && (o.pe.who = ""),
      (o.confirm = null),
      H(Un(), "plan"));
  },
  pedit(t) {
    const e = o.plans.find(n => n.id === t);
    e && ((o.pe = JSON.parse(JSON.stringify(e))), (o.pe.items = SoP(o.pe.items)), (o.confirm = null), H(Un(), "plan"));
  },
  padd(t) {
    (Et(), (t = +t), o.pe.items.push({ x: t, s: tp(o.pe, t) }), k(), Dt());
  },
  paddnew() {
    Et();
    const t = w("#pnewex"),
      e = (t ? t.value : "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (!e) {
      t && t.focus();
      return;
    }
    if (!Pa(e, "#pnewex", "paddnew")) return;
    const n = o.pe.items.findIndex(l => Re(o.ex[l.x]) === Re(e));
    if (n >= 0) {
      ((o.pe._dup = { name: o.ex[o.pe.items[n].x], pos: n }), k("warn"), Dt());
      const l = w(".dupbox");
      l && l.scrollIntoView({ block: "center" });
      return;
    }
    let s = o.ex.findIndex(l => Re(l) === Re(e));
    (s < 0 && (o.ex.push(e), (s = o.ex.length - 1), He()), (o.pe._dup = null), o.pe.items.push({ x: s, s: tp(o.pe, s) }), k(), Dt());
  },
  pdupadd(t) {
    const e = w("#pnewex");
    (e && (e.value = t), (o.pe._dup = null), G.paddnew());
  },
  pdupforce() {
    Et();
    const t = o.pe._dup;
    if (!t) return;
    const e = w("#pnewex");
    (e && (e.value = Jd(t.name, o.pe)), (o.pe._dup = null), G.paddnew());
  },
  pdupx() {
    (Et(), (o.pe._dup = null), Dt());
  },
  pdupshow(t) {
    (Et(), (o.pe._dup = null), Dt());
    const e = document.querySelectorAll("#sheetBody .pitem")[+t];
    e && (e.scrollIntoView({ block: "center" }), e.classList.add("flash"), setTimeout(() => e.classList.remove("flash"), 1400));
  },
  prm(t) {
    Et();
    const I = o.pe.items,
      i = +t;
    /* the first exercise of a superset goes: the next one is the first now, not a part of the superset above */ (I[i] &&
      !I[i].ss &&
      I[i + 1] &&
      delete I[i + 1].ss,
      I.splice(i, 1),
      Dt());
  },
  pst(t) {
    Et();
    const [e, n, s, i] = t.split(":"),
      l = o.pe.items[+e],
      r = l && l.s[+n],
      c = +i;
    if (r) {
      if (s === "r") {
        const orr = r[1],
          o4 = r[4] || 0;
        ((r[1] = Math.min(100, Math.max(1, r[1] + c))), r[4] > 0 && (r[4] = Math.min(100, Math.max(r[1] + 1, r[4] + c))));
        if (!(r[2] > 0) && orr !== r[1])
          for (let j = +n + 1; j < l.s.length; j++) {
            const d = l.s[j];
            if (d[2] > 0) continue;
            if (d[1] !== orr || (d[4] || 0) !== o4) break;
            ((d[1] = r[1]), r[4] > 0 ? (d[4] = r[4]) : delete d[4]);
          }
      } else if (s === "r2") r[4] = Math.min(100, Math.max(1, (r[4] || r[1]) + c));
      else {
        Yt = IuP(l);
        const p = { w: r[0] },
          ow = r[0];
        (Rn(p, c, l.st || Dn(l.x)), (r[0] = p.w), (Yt = null));
        if (!(r[2] > 0) && ow !== r[0])
          for (let j = +n + 1; j < l.s.length; j++) {
            const d = l.s[j];
            if (d[2] > 0) continue;
            if (d[0] !== ow) break;
            d[0] = r[0];
          }
      }
      (k(), Dt());
    }
  },
  peu(t) {
    Et();
    const e = o.pe && o.pe.items[+t],
      n = e && o.ex[e.x];
    if (!n) return;
    const s = IuP(e) || o.unit || "kg",
      i = s === "lb" ? "kg" : "lb";
    i === (o.unit || "kg") ? delete e.u : (e.u = i);
    (k("light"),
      Dt(),
      tt(a("Упражнение «") + n + a("» — в ") + (i === "lb" ? "lb" : a("кг")) + ". " + a("Вес не меняется, только единицы отображения.")));
  },
  psdup(t) {
    Et();
    const [e, n] = String(t).split(":").map(Number),
      i = o.pe && o.pe.items[e],
      c = i && i.s[n];
    if (!c) return;
    if (i.s.length >= 12) {
      tt(a("Не больше 12 подходов"));
      return;
    }
    const d = [c[0], c[1], c[2] || 0];
    c[4] > 0 && d.push("", c[4]);
    (i.s.splice(n + 1, 0, d), k("light"), Dt());
  },
  sdup(t) {
    const [e, n] = String(t).split(":").map(Number),
      s = o.act;
    if (!s) return;
    o._sdel = null;
    const i = s.sets.filter(d => d[0] === e),
      l = i.length,
      r = pa(s, e),
      c = s.plan && s.plan.find(d => d.x === e),
      SP = SoL(s, e, l, r.length).indexOf(n);
    let w, q, y2, at;
    if (n < l) {
      const d = i[n];
      ((w = d[1]), (q = d[2]), (y2 = d[3] || 0), SoS(s, e, SP, 1), (at = SoF(s, e, SP)));
    } else {
      const d = r[n - l];
      if (!d) return;
      ((w = d.w), (q = d.r), (y2 = d.t || 0), SoS(s, e, SP, 1), (at = n - l + 1));
    }
    (r.splice(at, 0, { w, r: q, t: y2 }), c && c.s.splice(l + at, 0, [w, q, y2]), It(), k("light"), A());
  },
  psadd(t) {
    Et();
    const e = o.pe.items[+t];
    if (!e || e.s.length >= 12) return;
    const n = e.s[e.s.length - 1] || [0, 10];
    (e.s.push(n[2] ? [n[0], n[1], n[2] === 2 ? 2 : 1] : [n[0], n[1]]), k(), Dt());
  },
  pscm(t) {
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items[e] && o.pe.items[e].s[n];
    if (!s) return;
    for (; s.length < 3;) s.push(0);
    const i = e + ":" + n;
    (s[3]
      ? (o.pe._oc = i)
      : o.pe._oc === i
        ? (s[4] > 0 ? (s[3] = "") : s.length > 3 && (s.length = 3), (o.pe._oc = null))
        : ((s[3] = ""), (o.pe._oc = i)),
      k(),
      Dt(),
      setTimeout(() => {
        const l = document.querySelector('#sheetBody input[data-pi="' + e + '"][data-pj="' + n + '"][data-pc]');
        l && l.focus();
      }, 60));
  },
  pacol() {
    Et();
    try {
      localStorage.setItem("tb_pacol", localStorage.getItem("tb_pacol") === "1" ? "" : "1");
    } catch {}
    (k("light"), Dt());
  },
  pmv(t) {
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items,
      i = e + n;
    !s[e] ||
      i < 0 ||
      i >= s.length ||
      (([s[e], s[i]] = [s[i], s[e]]),
      [e, i, Math.max(e, i) + 1].forEach(l => {
        s[l] && delete s[l].ss;
      }),
      k(),
      Dt());
  },
  amv(t) {
    if (!o.act) return;
    const [e, n] = t.split(":").map(Number),
      s = o.act.order,
      i = s.indexOf(e),
      l = i + n;
    if (i < 0 || l < 0 || l >= s.length) return;
    [s[i], s[l]] = [s[l], s[i]];
    const r = ds(o.act);
    ([s[i], s[l], s[Math.max(i, l) + 1]].forEach(c => {
      const p = r.indexOf(c);
      p >= 0 && r.splice(p, 1);
    }),
      It(),
      k(),
      A());
  },
  prng(t) {
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items[e] && o.pe.items[e].s[n];
    if (s) {
      for (; s.length < 4;) s.push(s.length === 2 ? 0 : "");
      (s[4] > 0 || (s[4] = Math.min(100, s[1] + 4)), k("light"), Dt());
    }
  },
  prngx(t) {
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items[e] && o.pe.items[e].s[n];
    s && ((s.length = Math.min(s.length, 4)), k("light"), Dt());
  },
  prngall(t) {
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items[e],
      i = s && s.s[n];
    i &&
      (s.s.forEach(l => {
        if ((l[2] || 0) === (i[2] || 0) && l !== i) {
          for (; l.length < 4;) l.push(l.length === 2 ? 0 : "");
          ((l[1] = i[1]), (l[4] = i[4]));
        }
      }),
      k("ok"),
      Dt());
  },
  pswu(t) {
    if (o.pe && o.pe.from && !o.pe.who) return TyL();
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items[e] && o.pe.items[e].s[n];
    s && ((s[2] = s[2] === 1 ? 2 : s[2] === 2 ? 0 : 1), SoW(), k(), Dt());
  },
  pstep(t) {
    Et();
    const e = o.pe.items[+t];
    if (!e) return;
    const n = ke(),
      s = e.st || Dn(e.x);
    let i = n.findIndex(l => Math.abs(l - s) < 1e-6);
    ((e.st = n[(i + 1) % n.length]), k(), Dt());
  },
  ppctv(t) {
    Et();
    const e = o.pe._pct != null ? o.pe._pct : 5;
    ((o.pe._pct = Math.min(50, Math.max(0.5, Math.round((e + +t) * 10) / 10))), k(), Dt());
  },
  pcthide() {
    Et();
    try {
      localStorage.setItem("tb_pcthide", localStorage.getItem("tb_pcthide") === "1" ? "" : "1");
    } catch {}
    (k("light"), Dt());
  },
  pscope(t) {
    (Et(), (o.pe._scope = t), (o.pe._msg = ""), k(), Dt());
  },
  papply(t) {
    Et();
    const e = o.pe,
      n = (e._pct != null ? e._pct : 5) * +t,
      s = e._scope === "wu" ? "wu" : "work",
      i = JSON.stringify(e.items),
      so = SoM(e.items);
    let l = 0,
      r = 0;
    for (const c of e.items) {
      const p = c.st || Dn(c.x),
        d = Math.round(bt(p) * 1e3) / 1e3;
      for (const u of c.s) {
        if (!(u[0] > 0) || (s === "wu" && !u[2]) || (s === "work" && u[2])) continue;
        l++;
        const h = bt(u[0]),
          m = Math.max(d, Math.round((h * (1 + n / 100)) / d) * d),
          f = Math.min(1e3, Math.round(Jn(m) * 1e3) / 1e3);
        Math.abs(f - u[0]) > 1e-6 && ((u[0] = f), r++);
      }
    }
    (r && (e._uso = so),
      (e._undo = r ? i : e._undo),
      (e._msg = l
        ? a("Изменено подходов: ") + r + a(" из ") + l + (r < l ? a(". Остальные без изменений: разница меньше шага.") : ".")
        : a("Нет подходов с весом для изменения.")),
      k(r ? "ok" : "light"),
      Dt());
  },
  pundo() {
    (Et(),
      o.pe._undo &&
        ((o.pe.items = JSON.parse(o.pe._undo)),
        SoU(o.pe.items, o.pe._uso),
        (o.pe._undo = null),
        delete o.pe._uso,
        (o.pe._msg = a("Изменение отменено."))),
      k(),
      Dt());
  },
  psdel(t) {
    Et();
    const [e, n] = t.split(":").map(Number),
      s = o.pe.items[e];
    if (s) {
      if (s.s.length <= 1) {
        tt(a("Это последний подход. Чтобы убрать упражнение, нажмите × рядом с его названием."));
        return;
      }
      (s.s.splice(n, 1), k(), Dt());
    }
  },
  pcardio(t) {
    Et();
    const e = Q === "en" ? "Cardio: " : Q === "uk" ? "Кардіо: " : "Кардио: ",
      n = t === "own" ? Y((w("#pcname") || {}).value, 60) : a(sr[+t] || "");
    if (!n) {
      const p = w("#pcname");
      p && p.focus();
      return;
    }
    const s = (e + n.charAt(0).toLowerCase() + n.slice(1)).slice(0, 80),
      i = parseInt((w("#pcmin") || {}).value, 10);
    let l = o.ex.findIndex(p => p.toLowerCase() === s.toLowerCase());
    l < 0 && (o.ex.push(s), (l = o.ex.length - 1), He());
    const r = { x: l, s: [[0, 1]] };
    (i > 0 && i < 300 && (r.c = i + " " + a("мин")), o.pe.items.push(r), k("ok"), Dt(), tt(a("Кардио добавлено")));
    const c = document.querySelectorAll("#sheetBody .pitem");
    c.length && c[c.length - 1].scrollIntoView({ block: "center" });
  },
  pprop(t) {
    (Et(), (o.pe._prop = t), k("light"), Dt());
  },
  psave() {
    (Et(), o.pe && (o.pe.items = SoI(o.pe.items)));
    if (o.pe && o.pe._tpl != null) {
      const l = o.pe,
        r = Je(o.gen)[l._tpl];
      if (!r) return;
      (l.items.forEach(p =>
        p.s.forEach(d => {
          d[4] > 0
            ? ((d[2] = d[2] || 0), (d[3] = d[3] || ""))
            : (d.length > 4 && (d.length = 4), d.length > 3 && !d[3] && (d.length = 3), d.length === 3 && !d[2] && (d.length = 2));
        }),
      ),
        l.items.length && delete l.items[0].ss);
      const on0 = r.n,
        op = JSON.parse(JSON.stringify(Ms(r)));
      ((r.pi = l.items), (r.n = Y(l.name, 60)), (o.pe = null), ln(), k("ok"), H(on(), "gen"), GPr(l._tpl, on0, op));
      const c = w(".panel");
      c && o._gy != null && (c.scrollTop = o._gy);
      return;
    }
    const t = o.pe,
      e = t._prop || "one",
      n = Ii(Object.assign({}, t, { date: t.date }), e);
    if ((delete t._prop, t.who != null && !t.who)) {
      w("#perr").textContent = a("Укажите имя клиента.");
      return;
    }
    if (
      (PeS(t),
      t.who == null && delete t.who,
      delete t._pct,
      delete t._scope,
      delete t._undo,
      delete t._uso,
      delete t._msg,
      delete t._oc,
      delete t._src,
      delete t._dup,
      delete t._m,
      delete t._mg,
      t.items.forEach(l =>
        l.s.forEach(r => {
          r[4] > 0
            ? ((r[2] = r[2] || 0), (r[3] = r[3] || ""))
            : (r.length > 4 && (r.length = 4), r.length > 3 && !r[3] && (r.length = 3), r.length === 3 && !r[2] && (r.length = 2));
        }),
      ),
      !t.date)
    ) {
      w("#perr").textContent = a("Выберите дату.");
      return;
    }
    if (!t.items.length) {
      w("#perr").textContent = a("Добавьте хотя бы одно упражнение.");
      return;
    }
    if ((delete t.items[0].ss, o.plans.find(l => l.date === t.date && l.id !== t.id && (l.who || "") === (t.who || "")))) {
      const L = o.plans.find(l => l.date === t.date && l.id !== t.id && (l.who || "") === (t.who || ""));
      w("#perr").innerHTML =
        y(
          a("На {d} уже есть план «{n}»")
            .replace("{d}", E(t.date))
            .replace("{n}", L.name || a("Тренировка")) +
            (L.done ? " — " + a("выполнен") : "") +
            ".",
        ) +
        '<div class="btnrow" style="margin-top:8px"><button class="btn" data-a="pconfopen" data-x="' +
        y(L.id) +
        '">' +
        a("Открыть его") +
        '</button><button class="btn" data-a="pconfrep" data-x="' +
        y(L.id) +
        '">' +
        a("Заменить этим") +
        "</button></div>";
      return;
    }
    const Oi = (() => {
      const l = t.id && o.plans.find(c => c.id === t.id);
      return l ? JSON.parse(JSON.stringify(l.items)) : null;
    })();
    {
      const l = t.id && o.plans.find(c => c.id === t.id),
        r = fo;
      l && l.sent && t.who && r(l) !== r(t) && (t.chg = Date.now());
    }
    if (!t.id) ((t.id = "p" + Date.now().toString(36)), o.plans.push(t));
    else {
      const l = o.plans.findIndex(r => r.id === t.id);
      /* the link came back while the editor was open (restore-sent.js) */
      l >= 0 &&
        t.who &&
        I(o.plans[l].who, t.who) &&
        ["pg", "sid", "wsid", "lk", "rv", "rvh", ...(t.bs || t.bo ? [] : ["bs", "bo"])].forEach(
          f => t[f] == null && o.plans[l][f] != null && (t[f] = o.plans[l][f]),
        );
      l >= 0 ? (o.plans[l] = t) : o.plans.push(t);
    }
    (n.upd.forEach(l => {
      const r = En(l.name) === En(t.name) && En(t.name);
      ((l.items = MbKe(l.items, r && Oi ? PrM(SoI(Oi), t.items, SoI(l.items)) : JSON.parse(JSON.stringify(t.items)))),
        r || (l.name = t.name),
        l.who && l.sent && (l.chg = Date.now()));
    }),
      n.add.forEach((l, r) => {
        const c = JSON.parse(JSON.stringify(t));
        ((c.id = "p" + Date.now().toString(36) + "c" + r),
          (c.date = l),
          delete c.sent,
          delete c.done,
          delete c.cpid,
          delete c.sid,
          delete c.wsid,
          delete c.lk,
          delete c.chg,
          delete c.auto,
          delete c.bs,
          delete c.bo,
          delete c.pgk,
          o.plans.push(c));
      }));
    const i = n.upd.concat(n.add);
    (o.plans.sort((l, r) => (l.date < r.date ? -1 : 1)),
      jt(),
      k("ok"),
      (o.pe = null),
      Fs(),
      W(),
      A(),
      (async () => {
        for (const l of [t, ...n.upd]) l.who && l.chg && (await Qs(l, l !== t));
      })(),
      t.who ? jo(t.who) : i.length && tt(a("Изменения перенесены: ") + TrN(i.length)),
      t.who && i.length ? tt(a("Изменения перенесены: ") + TrN(i.length)) : t.who && tt(a("План сохранён: ") + t.who));
  },
  pdel() {
    if (o.confirm !== "pdel") {
      (Et(), (o.confirm = "pdel"), Dt());
      return;
    }
    const t = o.pe.who,
      /* gone from the list while it was open here: the delete still counts (restore-sent.js) */
      PD = o.plans.find(e => e.id === o.pe.id) || (t && o.pe.id ? o.pe : null);
    PD && !PD.who && RdAdd(PD);
    (PlX(o.pe.id), jt(), (o.pe = null), Fs(), W(), A(), t && jo(t));
    PD && PD.who && (LkA(PD).length ? PDel(PD) : /* its first send is still on its way */ JPdel([PD]));
  },
  kcvsw() {
    ((o._kcvM = o._kcvM === "lb" ? "kg" : "lb"), k("light"), A());
    o._kcvM === "lb" &&
      setTimeout(() => {
        const i = document.querySelector(".kcvi");
        i && i.focus();
      }, 60);
  },
  pconfopen(t) {
    G.pedit(t);
  },
  pconfrep(t) {
    Et();
    const e = o.plans.find(n => n.id === t);
    if (!e || !o.pe) return;
    if (e.who && e.sent) {
      o.pe.id = e.id;
      (["sent", "sid", "wsid", "lk", "gd", "got", "cpid", "auto", "cmf", "pg", "rv", "rvh", "bs"].forEach(
        f => e[f] != null && (o.pe[f] = e[f]),
      ),
        k("light"),
        G.psave());
      return;
    }
    e.who ? JPdel([e]) : RdAdd(e);
    (PlX(t), jt(), k("light"), G.psave());
  },
  pswap(t) {
    const e = o.plans.find(n => n.id === t);
    e && ((o._swap = t), (o.confirm = null), k("light"), H(Xp(e), "swap"));
  },
  pswapgo(t) {
    const e = o.plans.find(l => l.id === o._swap),
      n = o.plans.find(l => l.id === t);
    if (!e || !n) return;
    const s = e.date;
    (PMv(e, n.date), PMv(n, s), (e.date = n.date), (n.date = s));
    let i = !1;
    ([e, n].forEach(l => {
      l.who && l.sent && ((l.chg = Date.now()), (i = !(l.sid || l.wsid)), setTimeout(() => Qs(l), 50));
    }),
      o.plans.sort((l, r) => (l.date < r.date ? -1 : 1)),
      jt(),
      (o._swap = null),
      k("ok"),
      W(),
      A(),
      tt(a("Тренировки поменялись местами") + (i ? a(" · отправьте клиенту заново") : "")));
  },
  pmovego() {
    const t = o.plans.find(i => i.id === o._swap);
    if (!t) return;
    const e = (w("#pswapd") || {}).value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e || "")) {
      w("#pswaperr").textContent = a("Укажите дату.");
      return;
    }
    if (e === t.date) {
      W();
      return;
    }
    const n = o.plans.find(i => i.id !== t.id && !i.done && i.date === e && (t.who ? I(i.who, t.who) : !i.who));
    if (n) return G.pswapgo(n.id);
    (PMv(t, e), (t.date = e));
    let s = !1;
    (t.who && t.sent && ((t.chg = Date.now()), (s = !(t.sid || t.wsid)), setTimeout(() => Qs(t), 50)),
      o.plans.sort((i, l) => (i.date < l.date ? -1 : 1)),
      jt(),
      (o._swap = null),
      k("ok"),
      W(),
      A(),
      tt(a("Тренировка перенесена") + (s ? a(" · отправьте клиенту заново") : "")));
  },
  pmark(t) {
    const e = t.lastIndexOf(":"),
      n = t.slice(0, e),
      s = t.slice(e + 1),
      i = o.plans.find(u => u.id === n);
    if (!i) return;
    if (i.who != null || s === "0") {
      if (((i.st = s === "1" ? "done" : "miss"), jt(), k(s === "1" ? "ok" : "light"), A(), Jt)) {
        const u = w("#sheetBody");
      }
      return;
    }
    if (!de("lite") && !(i.from && Rs()))
      return $t("lite", a("Чтобы записывать свои тренировки, нужен тариф «Лайт» или «Коуч»."), () => {});
    const l = z(i.date).getTime() + 12 * 36e5;
    let r = 0;
    const c = [];
    for (const u of i.items) {
      if (ce(o.ex[u.x])) {
        (c.push([u.x, 0, 1, 0, r]), (r += 60));
        continue;
      }
      for (const h of SoT(u.s)) {
        const m = parseInt(String(h[1]).split(/[–-]/)[0], 10) || 0,
          f = [u.x, +h[0] || 0, m, h[2] ? (h[2] === 2 ? 2 : 1) : 0, r];
        (h[3] && (f[5] = h[3]), c.push(f), (r += 120));
      }
    }
    if (!c.length) return;
    const p = {
      id: Date.now().toString(36),
      s: l,
      e: l + r * 1e3 + 6e4,
      sets: c,
      man: 1,
      plan: i.items.map(u => ({ x: u.x, s: SoT(u.s).map(h => h.slice()), ...(u.u ? { u: u.u } : {}) })),
      pu: Object.fromEntries(i.items.filter(u => u.u).map(u => [u.x, u.u])),
      co: i.co || void 0,
      pdate: i.date,
    };
    (i.name && (p.pname = i.name), i.from && (p.from = i.from), i.cpid && (p.cpid = i.cpid));
    const d = Object.fromEntries(i.items.filter(u => u.c).map(u => [u.x, u.c]));
    (Object.keys(d).length && (p.pc = d),
      o.bw && ((p.bw = o.bw), (p.met = o.met)),
      PlX(i.id),
      jt(),
      o.hist.push(p),
      o.hist.sort((u, h) => h.s - u.s),
      rs(p),
      k("ok"),
      ShE(p),
      A(),
      H(ps(p, a("Тренировка отмечена выполненной")), "done"));
  },
  wkunmark(t) {
    const e = o.hist.find(s => s.id === t);
    if (!e || !e.man) return;
    const n = {
      id: "p" + Date.now().toString(36),
      date: e.pdate || q(e.s),
      name: e.pname || "",
      items: (e.plan || []).map(s => ({ x: s.x, s: s.s.map(i => i.slice()), ...(s.u ? { u: s.u } : {}) })),
      st: "miss",
    };
    e.co && (n.co = e.co);
    if ((e.from && (n.from = e.from), e.cpid && (n.cpid = e.cpid), e.pc)) for (const s of n.items) e.pc[s.x] && (s.c = e.pc[s.x]);
    ((o.hist = o.hist.filter(s => s.id !== t)),
      nt.del("w_" + t),
      Ao(),
      n.items.length && (o.plans.push(n), o.plans.sort((s, i) => (s.date < i.date ? -1 : 1)), jt()),
      k("light"),
      W(),
      A());
  },
  pstart(t) {
    const e = o.plans.find(n => n.id === t);
    if (e) {
      if (!de("lite") && !(e.from && Rs()))
        return $t("lite", a("Чтобы записывать свои тренировки, нужен тариф «Лайт» или «Коуч»."), () => {});
      if (o.act && !EmA()) {
        (W(), (o.tab = "train"), A());
        return;
      }
      ((o.act = {
        id: Date.now().toString(36),
        s: Date.now(),
        sets: [],
        order: e.items.map(n => n.x),
        plan: e.items.map(n => ({ x: n.x, s: SoT(n.s).map(s => s.slice()), ...(n.ss ? { ss: 1 } : {}), ...(n.u ? { u: n.u } : {}) })),
        pu: Object.fromEntries(e.items.filter(n => n.u).map(n => [n.x, n.u])),
        co: e.co || void 0,
        p0: e.co ? PcS(SoI(e.items)) : void 0,
        pid: e.id,
        from: e.from || void 0,
        cpid: e.cpid || void 0,
        cci: e.cci || void 0,
        pname: e.name || "",
        pc: Object.fromEntries(e.items.filter(n => n.c).map(n => [n.x, n.c])),
        notes: {},
      }),
        (o.draft = {}),
        e.items.forEach(n => {
          const s = SoT(n.s)[0] || [0, 10];
          o.draft[n.x] = { w: s[0], r: s[1], wu: s[2] || 0 };
        }),
        (o.openEx = o.act.order[0]),
        (o.rest.end = 0),
        It(),
        W(),
        (o.tab = "train"),
        k("medium"),
        A(),
        window.scrollTo(0, 0));
    }
  },
  cal() {
    ((o._bw = null), (o._met = null), H(kd(), "cal"));
  },
  met(t) {
    const e = w("#bw");
    (e && (o._bw = e.value), (o._met = +t), k(), (w("#sheetBody").innerHTML = kd()));
  },
  savecal() {
    const t = w("#bw"),
      e = Jn(parseFloat(String(t ? t.value : "").replace(",", ".")));
    if (!(e >= 30 && e <= 300)) {
      ((w("#bwerr").textContent = a("Введите вес от 30 до 300 кг.")), t && t.focus());
      return;
    }
    if (
      ((o.bw = Math.round(e * 100) / 100),
      CwPx(),
      PrS({ w: o.bw }, "bw"),
      o._met && (o.met = o._met),
      In(),
      k("ok"),
      Jt && Jt.startsWith("wk:"))
    ) {
      const n = o.hist.find(s => s.id === Jt.slice(3));
      if (n) {
        ((w("#sheetBody").innerHTML = ps(n)), A());
        return;
      }
    }
    (W(), A());
  },
  start() {
    if (!de("lite")) return $t("lite", a("Чтобы записывать свои тренировки, нужен тариф «Лайт» или «Коуч»."), () => {});
    ((o.act = { id: Date.now().toString(36), s: Date.now(), sets: [], order: [] }),
      (o.openEx = null),
      (o.draft = {}),
      It(),
      A(),
      H(Md(), "add"));
  },
  addex() {
    (H(Md(), "add"),
      setTimeout(() => {
        const t = w("#newex");
        t && !o.ex.length && t.focus();
      }, 250));
  },
  pick(t) {
    ep(+t);
  },
  newex() {
    const t = w("#newex"),
      e = (t ? t.value : "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (!e) {
      t && t.focus();
      return;
    }
    if (!Pa(e, "#newex", "newex")) return;
    let n = o.ex.findIndex(s => s.toLowerCase() === e.toLowerCase());
    (n < 0 && (o.ex.push(e), (n = o.ex.length - 1), He()), ep(n));
  },
  setc(t) {
    const e = o.act && o.act.sets[+t];
    if (!e) return;
    const n = o.act.sets.filter(l => l[0] === e[0] && !l[3]).indexOf(e) + 1,
      s = e[3] === 2 ? 2 : e[3] ? 1 : 0,
      i = [
        [1, a("Разминка"), "Р"],
        [2, a("Подводящий"), "П"],
        [0, a("Рабочий"), "1"],
      ]
        .map(
          ([l, r, c]) =>
            '<button class="sk' +
            l +
            '" data-a="setk" data-x="' +
            l +
            '" aria-pressed="' +
            (s === l) +
            '"><i>' +
            c +
            "</i><b>" +
            r +
            "</b></button>",
        )
        .join("");
    H(
      "<h3>✏️ " +
        a("Изменить подход") +
        " · " +
        y(o.ex[e[0]] || "") +
        '</h3><p class="muted" style="margin:4px 0 12px;font-size:13px">' +
        (e[3] ? (e[3] === 2 ? a("Подводящий подход") : a("Разминочный подход")) : a("Рабочий подход ") + n) +
        '</p><div class="fform" style="grid-template-columns:1fr 1fr"><label><span class="flabel">' +
        a("Вес") +
        ", " +
        Z() +
        '</span><input class="field" id="setW" inputmode="decimal" value="' +
        at(Math.round(bt(e[1]) * 100) / 100) +
        '" style="font:700 20px var(--body)"></label><label><span class="flabel">' +
        a("Повторения") +
        '</span><input class="field" id="setR" inputmode="numeric" value="' +
        e[2] +
        '" style="font:700 20px var(--body)"></label></div>' +
        (o.act.from
          ? ""
          : '<div class="seg" id="setK" data-k="' + s + '" style="grid-template-columns:repeat(3,1fr);margin-top:10px">' + i + "</div>") +
        '<textarea class="cin" id="setcIn" rows="2" maxlength="120" style="margin-top:12px" placeholder="' +
        a("Комментарий к подходу, например: тяжело, болит плечо, лёгкий") +
        '">' +
        y(e[5] || "") +
        '</textarea><div class="err" id="setErr"></div><button class="btn primary wide" style="margin-top:12px" data-a="setcSave" data-x="' +
        t +
        '">' +
        a("Сохранить") +
        '</button><button class="btn danger wide" style="margin-top:8px" data-a="setDel" data-x="' +
        t +
        '">🗑 ' +
        a("Удалить этот подход") +
        "</button>",
      "setc",
    );
  },
  setk(t) {
    const e = w("#setK");
    e && ((e.dataset.k = t), e.querySelectorAll("button").forEach(n => n.setAttribute("aria-pressed", n.dataset.x === String(t))), k());
  },
  setcSave(t) {
    const e = o.act && o.act.sets[+t];
    if (!e) return;
    const n = Y((w("#setcIn") || {}).value, 120),
      s = Jn(parseFloat(String((w("#setW") || {}).value || "").replace(",", "."))),
      i = parseInt((w("#setR") || {}).value, 10);
    if (!(s >= 0 && s <= 1e3) || !(i >= 1 && i <= 200)) {
      w("#setErr").textContent = a("Проверьте вес и повторения.");
      return;
    }
    ((e[1] = Math.round(s * 100) / 100), (e[2] = i));
    const l = +((w("#setK") || {}).dataset || {}).k;
    (!o.act.from && (l === 0 || l === 1 || l === 2) && (e[3] = l),
      n ? (e[5] = n) : e.length > 5 && (e.length = 5),
      It(),
      k("ok"),
      W(),
      A(),
      tt(a("Подход изменён")));
  },
  setDel(t) {
    if (!(!o.act || !o.act.sets[+t])) {
      if (o.confirm !== "setdel" + t) {
        ((o.confirm = "setdel" + t),
          document.querySelectorAll("#sheetBody [data-a=setDel]").forEach(n => n.classList.toggle("arm", n.dataset.x === String(t))));
        const e = w('#sheetBody .dellist [data-a=setDel][data-x="' + t + '"] i');
        if (e) e.textContent = a("Ещё раз");
        else {
          const n = w("#sheetBody [data-a=setDel]");
          n && (n.textContent = a("Нажмите ещё раз, чтобы удалить"));
        }
        k("warn");
        return;
      }
      ((o.confirm = null), o.act.sets.splice(+t, 1), It(), k("ok"), W(), A(), tt(a("Подход удалён")));
    }
  },
  undopick(t) {
    t = +t;
    const e = o.act;
    if (!e) return;
    let n = 0;
    const s = e.sets.map((l, r) => [l, r]).filter(([l]) => l[0] === t);
    if (!s.length) return;
    o.confirm = null;
    const i =
      "<h3>🗑 " +
      a("Какой подход удалить?") +
      '</h3><p class="muted" style="margin:4px 0 12px;font-size:13px">' +
      y(o.ex[t] || "") +
      '</p><div class="dellist">' +
      s
        .map(([l, r], c) => {
          const p = l[3] === 2 ? a("Подводящий") : l[3] ? a("Разминка") : a("Подход ") + ++n;
          return (
            '<button data-a="setDel" data-x="' +
            r +
            '"><b>' +
            p +
            "</b><span>" +
            Nt(l[1]) +
            " " +
            Z() +
            " × " +
            l[2] +
            "</span>" +
            (c === s.length - 1 ? "<small>" + a("последний") + "</small>" : "") +
            "<i>🗑</i></button>"
          );
        })
        .reverse()
        .join("") +
      '</div><p class="note">' +
      a("Нажмите на подход дважды, чтобы удалить.") +
      "</p>";
    H(i, "undopick");
  },
  pause() {
    const t = o.act;
    t &&
      (t.pa
        ? ((t.pt = (t.pt || 0) + (Date.now() - t.pa)), delete t.pa, tt(a("Тренировка продолжается")))
        : ((t.pa = Date.now()), (o.rest.end = 0), tt(a("Тренировка на паузе"))),
      It(),
      k("medium"),
      A());
  },
  open(t) {
    t = +t;
    const e = o.act && $n(o.act, t),
      n = e ? e.members.includes(o.openEx) : o.openEx === t;
    ((o.openEx = n ? null : t), A());
  },
  logx(t) {
    const e = o.act;
    if (!e) return;
    const n = e.sets.length;
    (G.log(t), o.act && o.act.sets.length > n && setTimeout(() => G.exdone(t), 350));
  },
  exdone(t) {
    t = +t;
    const e = o.act;
    if (!e) return;
    /* plan not fully ticked: ask first and show what is not done */ if (o._exf) o._exf = 0;
    else if (e.plan) {
      const g = $n(e, t),
        M = g ? g.members : [t],
        L = [];
      for (const x of M) {
        const p = e.plan.find(b => b.x === x),
          c = e.sets.filter(b => b[0] === x).length;
        p && !ce(o.ex[x]) && c < p.s.length && L.push([x, p.s.slice(0, c).concat(pa(e, x).map(b => [b.w, b.r, b.t || 0])), c]);
      }
      if (L.length) {
        const R = e.order
          .filter(x => !M.includes(x) && !(e.fin || []).includes(x))
          .map(x => {
            const p = e.plan.find(b => b.x === x),
              c = e.sets.filter(b => b[0] === x).length;
            return p && c < p.s.length
              ? "<li><b>" + y(o.ex[x]) + "</b> · " + Math.min(c, p.s.length) + a(" из ") + p.s.length + a(" подх.") + "</li>"
              : "";
          })
          .join("");
        H(
          "<h3>" +
            a("План упражнения выполнен не полностью") +
            '</h3><p class="muted" style="margin:4px 0 10px">' +
            a("Неотмеченные подходы попадут в отчёт как не выполненные.") +
            "</p>" +
            L.map(
              ([x, s, K]) => (L.length > 1 || M.length > 1 ? '<div class="target">' + y(o.ex[x]) + "</div>" : "") + ExNd(s, K, " dlg"),
            ).join("") +
            (R ? '<div class="exnd dlg"><b>' + a("Ещё не выполнены упражнения") + '</b><ul class="exndl">' + R + "</ul></div>" : "") +
            '<div class="btnrow" style="margin-top:14px"><button class="btn" data-a="close">' +
            a("Отмена") +
            '</button><button class="btn primary" data-a="exdonef" data-x="' +
            t +
            '">' +
            a("Подтвердить") +
            "</button></div>",
          "exfin",
        );
        return;
      }
    }
    (e.fin || (e.fin = [])).includes(t) || (e.fin.push(t), It());
    const n = ls(e, t);
    if ((k("ok"), n == null)) {
      if (((o.openEx = null), e.short && !e.short.x)) {
        (A(), H(ShD(e), "shdone"));
        return;
      }
      ((o.confirm = "finish"), G.finish());
      return;
    }
    ((o.openEx = n), ExGo());
  },
  exdonef(t) {
    ((o._exf = 1), W(), G.exdone(t));
  },
  "w-"(t) {
    ((t = +t), dn(t, () => Rn(Pn(t), -1, Dn(t))), k(), A());
  },
  "w+"(t) {
    ((t = +t), dn(t, () => Rn(Pn(t), 1, Dn(t))), k(), A());
  },
  exu(t) {
    ((t = +t), Pn(t));
    const e = o.ex[t];
    if (!e) return;
    const n = Xt(t) || o.unit || "kg",
      s = n === "lb" ? "kg" : "lb";
    {
      const i = o.act,
        l = i && i.plan && i.plan.find(p => p.x === t),
        r = i && i.rd && i.rd[t],
        c = r && r[0] ? r[0].w : l && l.s[0] ? l.s[0][0] : 0;
      if (i && i.order && i.order.includes(t) && c > 0 && !o._exuAsk) {
        const p = f => at(Math.round(f * 10) / 10),
          d = n === "lb" ? "lb" : a("кг"),
          u = s === "lb" ? "lb" : a("кг"),
          h = n === "lb" ? c * Gt : c,
          m = s === "lb" ? c * Gt : c;
        H(
          "<h3>⚖️ " +
            a("Единицы веса") +
            " · " +
            y(e) +
            '</h3><p class="muted" style="margin:6px 0 14px">' +
            a("Сейчас вес в этом упражнении показан в") +
            " " +
            d +
            '.</p><button class="btn primary wide" style="width:100%" data-a="exukeep" data-x="' +
            t +
            '">' +
            a("Цифры были в") +
            " " +
            u +
            " — " +
            p(h) +
            " " +
            u +
            '</button><p class="note" style="margin:6px 0 14px">' +
            a("Цифры остаются те же, меняется только единица. Для плана, где вес по ошибке записан не в тех единицах.") +
            '</p><button class="btn wide" style="width:100%" data-a="exuconv" data-x="' +
            t +
            '">' +
            a("Перевести") +
            ": " +
            p(h) +
            " " +
            d +
            " ≈ " +
            p(m) +
            " " +
            u +
            "</button>",
          "exu",
        );
        return;
      }
    }
    (o.act
      ? ((o.act.pu = o.act.pu || {}), (o.act.pu[t] = s), It())
      : (s === (o.unit || "kg") ? delete Kt[e] : (Kt[e] = s),
        (() => {
          try {
            localStorage.setItem("tb_exu", JSON.stringify(Kt));
          } catch {}
        })()),
      k("light"),
      A(),
      tt(a("Упражнение «") + e + a("» — в ") + (s === "lb" ? "lb" : a("кг"))));
  },
  conv(t) {
    const e = t != null && t !== "";
    o._convX = e ? +t : null;
    const n = e ? Pn(+t).w : 100;
    H(Wl(n), "conv");
  },
  exuconv(t) {
    (W(), (o._exuAsk = 1));
    try {
      G.exu(t);
    } finally {
      o._exuAsk = 0;
    }
  },
  exukeep(t) {
    t = +t;
    const e = o.act;
    if ((W(), !e)) return;
    const n = Xt(t) || o.unit || "kg",
      s = n === "lb" ? Gt : 1 / Gt,
      i = r => Math.min(1e3, Math.round(r * s * 1e3) / 1e3),
      l = e.plan && e.plan.find(r => r.x === t);
    (l &&
      l.s.forEach(r => {
        r[0] > 0 && (r[0] = i(r[0]));
      }),
      e.rd &&
        e.rd[t] &&
        e.rd[t].forEach(r => {
          r.w = i(r.w);
        }),
      e.sets.forEach(r => {
        r[0] === t && (r[1] = i(r[1]));
      }));
    {
      const r = pn(t);
      r.w = i(r.w);
    }
    (It(), (o._exuAsk = 1));
    try {
      G.exu(t);
    } finally {
      o._exuAsk = 0;
    }
  },
  exunit(t) {
    const [e, n] = t.split(":"),
      s = o.ex[+e];
    if (!s) return;
    (o.act
      ? ((o.act.pu = o.act.pu || {}), (o.act.pu[+e] = n), It())
      : (n === (o.unit || "kg") ? delete Kt[s] : (Kt[s] = n),
        (() => {
          try {
            localStorage.setItem("tb_exu", JSON.stringify(Kt));
          } catch {}
        })()),
      k("light"));
    const i = w("#ckg"),
      l = i ? parseFloat(String(i.value).replace(",", ".")) || 0 : 100;
    ((w("#sheetBody").innerHTML = Wl(l)), A());
  },
  unit(t) {
    const e = w("#ckg"),
      n = e ? parseFloat(String(e.value).replace(",", ".")) || 0 : 100;
    ((o.unit = "kg"), In(), k(), (w("#sheetBody").innerHTML = Wl(n)), A());
  },
  "r-"(t) {
    t = +t;
    const e = Pn(t);
    ((e.r = Math.max(1, e.r - 1)), k(), A());
  },
  "r+"(t) {
    t = +t;
    const e = Pn(t);
    ((e.r = Math.min(200, e.r + 1)), k(), A());
  },
  apswu(t) {
    if (o.act && o.act.from) return TyL();
    const [e, n] = t.split(":").map(Number),
      s = o.act,
      i = s && s.plan && s.plan.find(c => c.x === e),
      l = i && i.s[n];
    if (!l) return;
    ((l[2] = l[2] === 1 ? 2 : l[2] === 2 ? 0 : 1), l.length > 3 && !l[2] && !l[3] && (l.length = Math.max(2, l.length)));
    const r = s.sets.filter(c => c[0] === e).length,
      q = pa(s, e)[n - r];
    q && (q.t = l[2] || 0);
    if (n === r) {
      const c = pn(e);
      c.wu = l[2] || 0;
    }
    (SoW(), It(), k(), A());
  },
  wu(t) {
    if (o.act && o.act.from) return TyL();
    t = +t;
    const e = Pn(t);
    ((e.wu = e.wu === 1 || e.wu === !0 ? 2 : e.wu === 2 ? 0 : 1), k(), A());
  },
  log(t) {
    ((t = +t), (o._keep = Date.now()), o.act && o.act.pa && ((o.act.pt = (o.act.pt || 0) + (Date.now() - o.act.pa)), delete o.act.pa));
    const e = Pn(t),
      n = w("#sc");
    n && +n.dataset.x === t && (e.c = Y(n.value, 120));
    const s = [t, e.w, e.r, TyP(o.act, t, o.act.sets.filter(l => l[0] === t).length, e.wu), Math.round(Oa(o.act) / 1e3)];
    (e.c && (s[5] = e.c), (e.c = ""), o.act.sets.push(s), (o._newSet = o.act.sets.length - 1), (o.rest.hidden = 0), It(), k("medium"));
    const i = o.act.plan && o.act.plan.find(l => l.x === t);
    if (i) {
      const l = i.s[o.act.sets.filter(r => r[0] === t).length];
      l && ((e.w = l[0] > 0 ? l[0] : s[1]), (e.r = l[1]), (e.wu = l[2] || 0));
    }
    {
      const l = $n(o.act, t);
      if (l) {
        const r = h => o.act.sets.filter(m => m[0] === h).length,
          c = r(t),
          p = h => {
            const m = o.act.plan && o.act.plan.find(f => f.x === h);
            return m ? m.s.length - r(h) : 1;
          },
          d = l.members.indexOf(t);
        let u = null;
        for (let h = d + 1; h < l.members.length; h++) {
          const m = l.members[h];
          if (p(m) > 0 && r(m) < c) {
            u = m;
            break;
          }
        }
        if (u != null) ((o.openEx = u), (o.rest.hidden = mi()));
        else {
          const h = l.members.find(m => p(m) > 0);
          h != null && (o.openEx = h);
        }
      }
    }
    A();
  },
  srt(t) {
    if (o.act && o.act.from) return TyL();
    const [e, n] = t.split(":").map(Number),
      s = o.act;
    if (!s) return;
    const i = s.sets.filter(r => r[0] === e),
      l = r => (r === 1 ? 2 : r === 2 ? 0 : 1);
    if (n < i.length) i[n][3] = l(i[n][3] || 0);
    else {
      const r = pa(s, e)[n - i.length];
      if (!r) return;
      r.t = l(r.t || 0);
      const c = s.plan && s.plan.find(p => p.x === e);
      c && c.s[n] && (c.s[n][2] = r.t);
    }
    (SoW(), It(), k("light"), A());
  },
  srw(t) {
    const [e, n, s] = t.split(":").map(Number),
      i = o.act;
    if (!i) return;
    const l = i.sets.filter(r => r[0] === e);
    if (n < l.length) {
      const r = { w: l[n][1] };
      (dn(e, () => Rn(r, s, Dn(e))), (l[n][1] = r.w), (o._kcvW = { x: e, w: r.w }));
    } else {
      const r = pa(i, e)[n - l.length];
      if (!r) return;
      (dn(e, () => Rn(r, s, Dn(e))), (o._kcvW = { x: e, w: r.w }));
    }
    (It(), k(), A());
  },
  srr(t) {
    const [e, n, s] = t.split(":").map(Number),
      i = o.act;
    if (!i) return;
    const l = i.sets.filter(r => r[0] === e);
    if (n < l.length) l[n][2] = Math.max(0, Math.min(200, (l[n][2] || 0) + s));
    else {
      const r = pa(i, e)[n - l.length];
      if (!r) return;
      r.r = Math.max(0, Math.min(200, (r.r || 0) + s));
    }
    (It(), k(), A());
  },
  sck(t) {
    const [e, n] = t.split(":").map(Number),
      s = o.act;
    if (!s) return;
    o._keep = Date.now();
    ((o._sdel = null), s.pa && ((s.pt = (s.pt || 0) + (Date.now() - s.pa)), delete s.pa));
    const i = s.sets.filter(h => h[0] === e),
      l = i.length,
      r = pa(s, e),
      c = s.plan && s.plan.find(h => h.x === e),
      SP = SoL(s, e, l, r.length).indexOf(n);
    if (n < l) {
      const h = i[n];
      s.so[e].splice(n, 1);
      const q = SoF(s, e, SP);
      if ((s.sets.splice(s.sets.indexOf(h), 1), r.splice(q, 0, { w: h[1], r: h[2], t: h[3] || 0 }), c && c.s[n])) {
        const m = c.s.splice(n, 1)[0];
        c.s.splice(l - 1 + q, 0, m);
      }
      (It(), k(), A());
      return;
    }
    const p = n - l,
      d = r[p];
    if (!d) return;
    const u = [e, d.w, d.r, d.t || 0, Math.round(Oa(s) / 1e3)];
    if ((s.sets.push(u), s.so[e].push(SP), r.splice(p, 1), c && c.s[n])) {
      const h = c.s.splice(n, 1)[0];
      c.s.splice(l, 0, h);
    }
    !c && !r.length && r.push({ w: d.w, r: d.r, t: 0 });
    {
      const h = pn(e),
        m = r[0];
      ((h.w = m ? m.w : d.w), (h.r = m ? m.r : d.r), (h.wu = (m && m.t) || 0));
    }
    ((o._newSet = s.sets.length - 1), (o.rest.hidden = 0), It(), k("medium"), A());
  },
  sadd(t) {
    t = +t;
    const e = o.act;
    if (!e) return;
    o._sdel = null;
    const n = pa(e, t),
      s = e.sets.filter(r => r[0] === t),
      i = e.plan && e.plan.find(r => r.x === t),
      l = n[n.length - 1] || (s.length ? { w: s[s.length - 1][1], r: s[s.length - 1][2] } : { w: +pn(t).w || 0, r: +pn(t).r || 10 });
    (n.push({ w: l.w, r: l.r, t: 0 }), i && i.s.push([l.w, l.r, 0]), It(), k("light"), A());
  },
  sdel(t) {
    const [e, n] = String(t).split(":").map(Number),
      s = o.act;
    if (!s) return;
    const i = s.sets.filter(d => d[0] === e),
      l = i.length,
      r = pa(s, e),
      c = s.plan && s.plan.find(d => d.x === e),
      SP = SoL(s, e, l, r.length).indexOf(n),
      so = s.so[e].slice(),
      p = c && c.s[n] ? c.s.splice(n, 1)[0] : null;
    if (n < l) {
      const d = i[n],
        u = s.sets.indexOf(d);
      (s.sets.splice(u, 1), s.so[e].splice(n, 1), (o._sdel = { x: e, k: "l", st: d, idx: u, pz: p, pi: n, so }));
    } else {
      const d = n - l;
      if (!r[d]) {
        p && c.s.splice(n, 0, p);
        return;
      }
      const u = r.splice(d, 1)[0];
      o._sdel = { x: e, k: "p", rw: u, j: d, pz: p, pi: n, so };
    }
    SoS(s, e, SP, -1);
    (It(), k("medium"), tt(a("Подход удалён")), A());
  },
  sundo() {
    const t = o._sdel,
      e = o.act;
    if (((o._sdel = null), !t || !e)) {
      A();
      return;
    }
    const n = e.plan && e.plan.find(s => s.x === t.x);
    if ((t.pz && n && n.s.splice(Math.min(t.pi, n.s.length), 0, t.pz), t.k === "l")) e.sets.splice(Math.min(t.idx, e.sets.length), 0, t.st);
    else {
      e.rd = e.rd || {};
      const s = e.rd[t.x] || (e.rd[t.x] = []);
      s.splice(Math.min(t.j, s.length), 0, t.rw);
    }
    t.so && ((e.so = e.so || {})[t.x] = t.so);
    (It(), k(), A());
  },
  sround(t) {
    t = +t;
    const e = o.act,
      n = e && $n(e, t);
    if (!n) return G.log(t);
    o._keep = Date.now();
    e.pa && ((e.pt = (e.pt || 0) + (Date.now() - e.pa)), delete e.pa);
    const s = Pn(t),
      i = w("#sc");
    i && +i.dataset.x === t && (s.c = Y(i.value, 120));
    const l = Math.round(Oa(e) / 1e3);
    let r = 0;
    for (const p of n.members) {
      const d = e.plan && e.plan.find(b => b.x === p),
        u = e.sets.filter(b => b[0] === p).length;
      if (d && u >= d.s.length) continue;
      const h = p === t ? s : Pn(p);
      let m = +h.w || 0;
      if (!m && !ce(o.ex[p]) && !e.from) {
        const b = Nn(p);
        b && (m = b[1]);
      }
      const f = [p, m, +h.r || 0, TyP(e, p, u, h.wu), l];
      if ((p === t && s.c && (f[5] = s.c), e.sets.push(f), r++, p === t && (h.c = ""), d)) {
        const b = d.s[u + 1],
          q0 = d.s[u] || [],
          cw = !(q0[0] > 0) || Math.abs(f[1] - q0[0]) > 0.01,
          cr = +q0[1] !== f[2];
        b && ((h.w = cw || !(b[0] > 0) ? f[1] : b[0]), (h.r = cr ? f[2] : b[1]), (h.wu = b[2] || 0));
      }
    }
    if (!r) return G.log(t);
    ((o.rest.hidden = 0), It(), k("medium"));
    const c = p => {
      const d = e.plan && e.plan.find(u => u.x === p);
      return d ? d.s.length - e.sets.filter(u => u[0] === p).length : 1;
    };
    ((o.openEx = n.members[0]), (o._newSet = e.sets.length - 1), k("medium"), A());
  },
  ass(t) {
    t = +t;
    const e = o.act;
    if (!e) return;
    const n = ds(e),
      s = n.indexOf(t);
    if (s >= 0) n.splice(s, 1);
    else if (e.order.indexOf(t) > 0) {
      n.push(t);
      const i = $n(e, t);
      if (i && i.size > Sr) {
        (n.pop(), k("warn"), tt(a("В суперсете может быть не больше 4 упражнений")));
        return;
      }
      o.openEx = i ? i.members[0] : t;
    }
    (It(), k("light"), A());
  },
  ssun(t) {
    t = +t;
    const e = o.act,
      n = e && $n(e, t);
    if (!n) return;
    const s = ds(e);
    (n.members.forEach(i => {
      const l = s.indexOf(i);
      l >= 0 && s.splice(l, 1);
    }),
      (o.openEx = n.members[0]),
      It(),
      k("light"),
      A());
  },
  ssmv(t) {
    const e = o.act;
    if (!e) return;
    const [n, s] = t.split(":").map(Number),
      i = $n(e, n);
    if (!i) return;
    const l = e.order,
      r = ds(e),
      c = l.indexOf(i.members[0]),
      p = c + i.size - 1;
    if ((s < 0 && c === 0) || (s > 0 && p === l.length - 1)) return;
    const d = l.splice(c, i.size),
      u = s < 0 ? c - 1 : c + 1;
    l.splice(u, 0, ...d);
    const h = m => {
      const f = r.indexOf(m);
      f >= 0 && r.splice(f, 1);
    };
    (h(l[u + i.size]),
      s < 0 ? h(l[u + i.size]) : h(l[u - 1]),
      h(d[0]),
      It(),
      k(),
      A(),
      setTimeout(() => Ja(document.querySelector('article.ex[data-ex="' + d[0] + '"]')), 30));
  },
  cdone(t) {
    if (((t = +t), o.act.sets.push([t, 0, 1, 0, Math.round(Oa(o.act) / 1e3)]), (o.rest.hidden = mi()), It(), k("ok"), o.act.plan)) {
      const e = o.act.plan.find(n => !o.act.sets.some(s => s[0] === n.x));
      e && (o.openEx = e.x);
    }
    A();
  },
  undo(t) {
    t = +t;
    for (let e = o.act.sets.length - 1; e >= 0; e--)
      if (o.act.sets[e][0] === t) {
        o.act.sets.splice(e, 1);
        break;
      }
    (It(), k(), A());
  },
  finish() {
    {
      const s = o.act;
      if (s && s.sets.length && o.confirm !== "finish") {
        const i = r => s.sets.filter(c => c[0] === r).length,
          l = [];
        for (const r of s.order || []) {
          if (ce(o.ex[r])) continue;
          const c = s.plan && s.plan.find(u => u.x === r),
            p = c ? c.s.length : 1,
            d = i(r);
          d < p && l.push([r, d, c ? p : 0]);
        }
        if (l.length) {
          (k("medium"),
            H(
              "<h3>⚠️ " +
                a("Тренировка выполнена не полностью") +
                '</h3><p class="muted" style="margin:6px 0 12px">' +
                a("Не сделано:") +
                '</p><div class="stack" style="gap:6px">' +
                l
                  .map(
                    ([r, c, p]) =>
                      '<div class="bwrow" style="pointer-events:none"><span>' +
                      y(o.ex[r] || "?") +
                      '</span><span class="muted">' +
                      (p ? c + " " + a("из") + " " + p + " " + a("подх.") : a("нет подходов")) +
                      "</span></div>",
                  )
                  .join("") +
                '</div><p style="margin:14px 0 12px;font-weight:700">' +
                a("Вы уверены, что хотите завершить тренировку?") +
                '</p><button class="btn primary wide" data-a="close">' +
                a("Продолжить тренировку") +
                '</button><button class="btn wide" style="margin-top:8px" data-a="finishok">' +
                a("Да, завершить") +
                "</button>",
              "finchk",
            ));
          return;
        }
      }
    }
    if (o.confirm !== "finish") {
      ((o.confirm = "finish"),
        A(),
        setTimeout(() => {
          o.confirm === "finish" && ((o.confirm = null), A());
        }, 3500));
      return;
    }
    o.confirm = null;
    const t = o.act;
    if (!t) {
      A();
      return;
    }
    if (((o.act = null), (o.rest.end = 0), (o.openEx = null), It(), !t.sets.length || o.hist.some(s => s.id === t.id))) {
      A();
      return;
    }
    (t.pid && (PlX(t.pid), jt()), t.pa && ((t.pt = (t.pt || 0) + (Date.now() - t.pa)), delete t.pa));
    const e = { id: t.id, s: t.s, e: Date.now() - (t.pt || 0), sets: t.sets },
      n = Object.fromEntries(Object.entries(t.notes || {}).filter(([, s]) => s));
    (Object.keys(n).length && (e.notes = n),
      t.pc && Object.keys(t.pc).length && (e.pc = t.pc),
      t.plan && (e.plan = t.plan),
      t.co && (e.co = t.co),
      t.p0 && (e.p0 = t.p0),
      t.sw && (e.sw = t.sw),
      t.rj && (e.rj = t.rj),
      t.pu && Object.keys(t.pu).length && (e.pu = t.pu),
      t.pname && (e.pname = t.pname),
      t.from && (e.from = t.from));
    {
      const s = [];
      for (const i of t.order || []) {
        const l = $n(t, i);
        l && l.members[0] === i && s.push(l.members.slice());
      }
      s.length && (e.ss = s);
    }
    if (
      (t.cpid && (e.cpid = t.cpid),
      t.cci && (e.cci = t.cci),
      t.who ? t.bw && (e.bw = t.bw) : o.bw && ((e.bw = o.bw), (e.met = o.met)),
      t.who)
    ) {
      const s = Object.assign(Qr(e), {
        id: "r" + Date.now().toString(36),
        at: Date.now(),
        c: t.who,
        cw: t.who,
        un: "",
        sn: 1,
        off: 1,
        ci: void 0,
        ...(t.wpid ? { pid: t.wpid } : {}),
      });
      e.bw || delete s.bw;
      (we() && (s.by = we()), o.reps.unshift(s), An(s));
      const i = t.wpid && o.plans.find(c => c.id === t.wpid);
      (i && ((i.done = s.id), jt()), Qi(t.who, "", 1));
      const l = Fe(t.who);
      let r = "";
      if (ZapL(l)) r = ZapUs(l, t);
      else if (l && Ui(l.n)) {
        const c = fa().find(p => p.id === l.pay.pk) || { s: 0 };
        c.s &&
          (l.pay.left--,
          an(),
          (r =
            '<div class="paycard ' +
            (l.pay.left <= 0 ? "bad" : l.pay.left <= 2 ? "warn" : "ok") +
            '" style="margin:0 0 12px"><b>💳 ' +
            a("Списано 1 занятие") +
            '</b><br><small class="muted">' +
            (l.pay.left < 0 ? a("Долг: ") + TrN(-l.pay.left) : a("Осталось ") + l.pay.left + " " + a("из") + " " + c.s) +
            "</small></div>"));
      }
      (k("ok"),
        A(),
        H(
          "<h3>✅ " +
            a("Тренировка с клиентом завершена") +
            " · " +
            y(t.who) +
            '</h3><p class="muted" style="margin:4px 0 12px">' +
            a("Отчёт сохранён в карточке клиента.") +
            "</p>" +
            r +
            Ba(s) +
            '<button class="btn primary wide" style="margin-top:12px" data-a="clcard" data-x="' +
            y(t.who) +
            '">' +
            a("Открыть карточку клиента") +
            "</button>",
          "done",
        ));
      return;
    }
    const ac = Acor(t),
      SH = t.short;
    SH && (e.short = SH.x ? 2 : 1);
    (o.hist.unshift(e), rs(e), k("ok"), ShE(e), A(), H(AcH(ac) + (SH ? ShPv(SH) : "") + ps(e, a("Тренировка завершена")), "done"));
  },
  finishok() {
    (W(), (o.confirm = "finish"), G.finish());
  },
  wk(t) {
    const e = o.hist.find(n => n.id === t);
    e && H(ps(e), "wk:" + t);
  },
  delwk(t) {
    if (o.confirm !== "del" + t) {
      o.confirm = "del" + t;
      const n = o.hist.find(s => s.id === t);
      w("#sheetBody").innerHTML = ps(n);
      return;
    }
    const e = o.hist.find(n => n.id === t);
    (e && up(e),
      (o.hist = o.hist.filter(n => n.id !== t)),
      nt.del("w_" + t),
      Ao(),
      W(),
      A(),
      tt(a("Тренировка удалена — её можно вернуть в «Истории»")));
  },
  rstok() {
    const t = o._rst;
    if (!t) return;
    const e = t.o,
      n = "w" + (+e.s).toString(36);
    if (!o.hist.some(s => s.id === n)) {
      const s = [];
      for (const [l, r] of e.x) {
        const c = Yo(String(l).slice(0, 60));
        for (const p of r) {
          const d = [c, +p[0] || 0, +p[1] || 0, p[2] === 2 ? 2 : p[2] ? 1 : 0, Math.max(0, +p[3] || 0)];
          s.push(d);
        }
      }
      s.sort((l, r) => l[4] - r[4]);
      const i = { id: n, s: +e.s, e: +e.e || +e.s + 36e5, sets: s };
      (e.n && (i.pname = String(e.n).slice(0, 40)), o.hist.push(i), o.hist.sort((l, r) => r.s - l.s), rs(i));
    }
    ((o.seen = [t.h, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      (o._rst = null),
      k("ok"),
      (o.tab = "hist"),
      A(),
      W(),
      tt(a("Тренировка возвращена")));
  },
  wtrash() {
    Mi().then(
      () => H(mr(), "trash"),
      () => tt(a("Нет связи с Telegram. Проверьте интернет и повторите.")),
    );
  },
  wundel(t) {
    const e = o._trash || [],
      n = e.find(s => s.w && s.w.id === t);
    n &&
      (o.hist.some(s => s.id === t) || (o.hist.push(n.w), o.hist.sort((s, i) => i.s - s.s), rs(n.w)),
      (o._trash = e.filter(s => s !== n)),
      gr(),
      k("ok"),
      A(),
      o._trash.length ? H(mr(), "trash") : W(),
      tt(a("Тренировка возвращена")));
  },
  sel(t) {
    const e = w("#pexpills"),
      n = e ? e.scrollLeft : 0,
      s = window.scrollY;
    ((o.sel = +t), A(), Pr(n, s));
  },
  pexclr() {
    ((o.pexq = ""), A(), Pr(0, window.scrollY));
  },
  cleardemo() {
    bp();
  },
  close() {
    ((rn.length = 0), W(), (fe = null), Bs());
  },
  "rest-"() {
    ((o.restSec = Math.max(15, o.restSec - 15)), In(), k(), ts());
  },
  "rest+"() {
    ((o.restSec = Math.min(600, o.restSec + 15)), In(), k(), ts());
  },
  restskip() {
    ((o.rest.hidden = mi()), ts());
  },
  snd() {
    ((o.snd = o.snd === !1), In(), Wd(), o.snd && ar("tick"), k(), ts());
  },
};
(Object.assign(G, Iu),
  Object.assign(G, Oh),
  Object.assign(G, l0),
  Object.assign(G, CwA),
  Object.assign(G, i0),
  Object.assign(G, Lh),
  (G.gmmgT = t => {
    const s = w(".panel"),
      y = s ? s.scrollTop : 0;
    o._gmmgO = o._gmmgO || {};
    ((o._gmmgO[t] = !o._gmmgO[t]), k("light"), H(on(), "gen"));
    const q = w(".panel");
    q && (q.scrollTop = y);
  }),
  (G.tierjump = t => {
    const e = document.getElementById("tier_" + t);
    e && (k("light"), e.scrollIntoView({ behavior: "smooth", block: "start" }));
  }),
  (G.ciotog = () => {
    try {
      localStorage.setItem("tb_cio", CiO() ? "0" : "1");
    } catch {}
    A();
  }),
  Object.assign(G, fh),
  Object.assign(G, Eh, Sg, W0, V0, Zu),
  Object.assign(G, Th),
  Object.assign(G, gh),
  Object.assign(G, Ru),
  Object.assign(G, f0),
  Object.assign(G, $0),
  Object.assign(G, P0),
  Object.assign(G, ObA),
  Object.assign(G, L0),
  Object.assign(G, {
    exk(t) {
      t = +t;
      const e = ["bar", "stack", "none"],
        n = pr(t),
        s = e[(e.indexOf(n) + 1) % 3],
        i = ja[o.ex[t]] || "";
      ja[o.ex[t]] = s + (i.includes(":") ? ":" + i.split(":")[1] : "");
      try {
        localStorage.setItem("tb_exk", JSON.stringify(ja));
      } catch {}
      (k("light"), A());
    },
    tile(t) {
      t = +t;
      const e = qt() ? [5, 10, 15, 20].map(i => i / Gt) : [2.5, 5, 7.5, 10],
        n = ur(t);
      let s = e.findIndex(i => Math.abs(i - n) < 0.01);
      ja[o.ex[t]] = "stack:" + Math.round(e[(s + 1) % e.length] * 1e3) / 1e3;
      try {
        localStorage.setItem("tb_exk", JSON.stringify(ja));
      } catch {}
      (k("light"), A());
    },
  }),
  Object.assign(G, {
    bioopen() {
      li("sim", "self", null, !0);
    },
    biofor(t) {
      const e = String(t).indexOf("|");
      li("sim", "self", null, !0, e < 0 ? t : t.slice(0, e), e < 0 ? "" : t.slice(e + 1));
    },
    biocoach() {
      li("an", "coach");
    },
    async csview(t) {
      let c = null,
        cn = "",
        me = "";
      if (na()) {
        c = (CSDEMO.d1 || []).find(x => x.id === t);
        cn = "Анна Коваль";
      } else {
        H('<p class="muted" style="text-align:center;margin:30px 0">' + a("Загружаем…") + "</p>", "csv");
        try {
          const r = await _t("/api/case/get", { id: t });
          c = r.c;
          cn = r.cn;
          me = r.me;
        } catch {}
      }
      if (!c) {
        tt(a("Кейс не найден"));
        return;
      }
      k("light");
      const bk = Jt === "cdedit" || o.cd._csfrom === "edit";
      o.cd._csfrom = bk ? "edit" : "p";
      H(
        '<button class="link" data-a="' +
          (bk ? "cdedit" : "csback") +
          '" style="margin:-4px 0 8px">← ' +
          a(bk ? "Моя анкета в каталоге" : "Назад к анкете") +
          "</button>" +
          CsView(c, cn, me),
        "csv",
      );
      c.st === "ok" && CsHit(c.id || t, me);
    },
    async csed(t) {
      let c = null;
      if (na()) c = (CSDEMO.d1 || []).find(x => x.id === t);
      else {
        H('<p class="muted" style="text-align:center;margin:30px 0">' + a("Загружаем…") + "</p>", "csedit");
        try {
          const r = await _t("/api/case/get", { id: t });
          c = r && r.c;
        } catch {}
      }
      if (!c) {
        tt(a("Кейс не найден"));
        H(Ln(), "cdedit");
        return;
      }
      const ph = c.ph || c.th || {};
      o.cse = {
        id: t,
        edit: 1,
        st: c.st,
        np: !!c.np,
        cl: "",
        pick: 1,
        d: JSON.parse(JSON.stringify(c.d || {})),
        off: {},
        ph: { ...ph },
        th: { ...(c.th || ph) },
        fr: JSON.parse(JSON.stringify(c.fr || {})),
        nm: c.nm || "",
        t: c.t || "",
        phc: 0,
      };
      o.cd._csfrom = "edit";
      k("light");
      H(CsEd(), "csedit");
    },
    csask(t) {
      o._csa = { id: t, q: "", err: "" };
      k("light");
      H(CsAskV(), "csask");
    },
    async csaskgo() {
      const e = o._csa;
      if (!e || e.busy) return;
      const f = w("#csaq");
      f && (e.q = f.value);
      const q = e.q.trim();
      if (q.length < 5) {
        e.err = a("Напишите вопрос — хотя бы несколько слов.");
        H(CsAskV(), "csask");
        return;
      }
      if (na() || !ht) {
        e.err = a("Отправка работает в приложении в Telegram.");
        H(CsAskV(), "csask");
        return;
      }
      e.busy = 1;
      e.err = "";
      H(CsAskV(), "csask");
      let r = null,
        er = "";
      try {
        r = await _t("/api/case/ask", { id: e.id, q });
      } catch (x) {
        er = String(x);
      }
      e.busy = 0;
      if (r && r.ok) {
        k("ok");
        o._csa = null;
        H(
          '<div style="text-align:center;padding:18px 4px 4px"><div style="font-size:46px;line-height:1">💬</div><h3 style="margin:12px 0 6px">' +
            a("Вопрос отправлен") +
            '</h3><p class="muted" style="line-height:1.5;margin:0 0 18px">' +
            a("Клиент получит его от бота Million. Если захочет ответить, напишет вам в Telegram.") +
            '</p></div><button class="btn primary wide" data-a="csback">' +
            a("Назад к анкете") +
            "</button>",
          "csask",
        );
        return;
      }
      const m = (r && r.error) || er;
      e.err = a(
        /nouser/.test(m)
          ? "Чтобы клиент мог ответить, добавьте имя пользователя (@ник) в настройках Telegram."
          : /again/.test(m)
            ? "Вы уже спрашивали этого клиента. Новый вопрос можно отправить через неделю."
            : /off|403/.test(m)
              ? "Клиент больше не принимает вопросы."
              : /slow|429/.test(m)
                ? "Слишком много вопросов подряд. Попробуйте чуть позже."
                : "Не удалось отправить. Проверьте связь и попробуйте ещё раз.",
      );
      H(CsAskV(), "csask");
    },
    async csqat() {
      const r = o._csk;
      if (!r) return;
      const on = r.c.qa ? 0 : 1;
      try {
        const x = await _t("/api/case/qa", { id: r.c.id, on });
        x && x.ok && (r.c.qa = x.qa);
      } catch {
        tt(a("Не удалось. Проверьте связь."));
        return;
      }
      k("light");
      tt(a(r.c.qa ? "Вопросы включены" : "Вопросы выключены"));
      H(CsOkV(r), "csok");
    },
    async csnpy() {
      await CsNp(1);
    },
    async csnpn() {
      await CsNp(0);
    },
    csback() {
      const id = o.cd._cspid;
      o.cd._csfrom = "";
      id ? G.cdopen(id) : H(Cs(), "cd");
    },
    csnew() {
      if (na() && !K.demo) {
      }
      o.cse = { cl: "", pick: 0, d: {}, off: {}, ph: {}, th: {}, fr: {}, nm: "", t: "" };
      o.cd._csfrom = "edit";
      k("light");
      H(CsEd(), "csedit");
    },
    async cscl(t) {
      const e = o.cse;
      if (!e) return;
      CsSv();
      e.cl = t || "";
      e.pick = 1;
      e.off = {};
      e.d = t ? await CsData(t) : {};
      !e.nm && t && (e.nm = String(t).split(/\s+/)[0]);
      k("light");
      H(CsEd(), "csedit");
    },
    csoff(t) {
      const e = o.cse;
      if (!e) return;
      CsSv();
      e.off[t] = !e.off[t];
      k("light");
      H(CsEd(), "csedit");
    },
    async cssend() {
      const e = o.cse;
      if (!e || e.busy) return;
      CsSv();
      const D = {},
        M = { per: "mo", bw: "bw", wa: "wa" };
      for (const k0 in M) e.d[M[k0]] != null && !e.off[k0] && (D[M[k0]] = e.d[M[k0]]);
      e.d.v && (D.v = 1);
      if (!e.pick && !e.edit) {
        e.err = a("Выберите клиента или «Без данных Million».");
        H(CsEd(), "csedit");
        return;
      }
      if (!e.t.trim() && !e.th.a && !e.th.b && !Object.keys(D).filter(x => x !== "v").length) {
        e.err = a("Добавьте фото, текст или цифры.");
        H(CsEd(), "csedit");
        return;
      }
      if (na() || !ht) {
        e.err = a("Отправка работает в приложении в Telegram.");
        H(CsEd(), "csedit");
        return;
      }
      if (e.edit) {
        e.busy = 1;
        e.err = "";
        H(CsEd(), "csedit");
        try {
          const c = { t: e.t.trim(), nm: e.nm.trim(), d: D, fr: CsFo(e) };
          e.phc && ((c.ph = e.ph), (c.th = e.th));
          const r = await _t("/api/case/edit", { id: e.id, nph: e.phc ? 1 : 0, c });
          if (!r || !r.ok) throw 0;
          e.busy = 0;
          o.cse = null;
          o.cd.csm = null;
          o.cd._csml = 0;
          k("ok");
          tt(a(r.np ? "Сохранено. Новые фото ждут подтверждения клиента — ему пришло сообщение в боте." : "✅ Изменения сохранены"));
          H(Ln(), "cdedit");
        } catch (x) {
          e.busy = 0;
          e.err = a("Не удалось сохранить. Проверьте связь и попробуйте ещё раз.");
          H(CsEd(), "csedit");
        }
        return;
      }
      e.busy = 1;
      e.err = "";
      H(CsEd(), "csedit");
      try {
        const r = await _t("/api/case/put", { c: { t: e.t.trim(), nm: e.nm.trim(), d: D, ph: e.ph, th: e.th, fr: CsFo(e) } });
        if (!r || !r.id) throw 0;
        e.busy = 0;
        o.cse = null;
        o.cd.csm = null;
        o.cd._csml = 0;
        k("ok");
        tt(a("✅ Отправлено на проверку. Кейс появится в анкете после подтверждения."));
        H(CsSent(r.id), "cssent");
        CsShare(r.id);
      } catch (x) {
        e.busy = 0;
        e.err = a(
          String(x).includes("403") ? "Кейсы доступны с тарифом «Коуч»." : "Не удалось отправить. Проверьте связь и попробуйте ещё раз.",
        );
        H(CsEd(), "csedit");
      }
    },
    csshare(t) {
      k("light");
      CsShare(t);
    },
    csfr(t) {
      const e = o.cse;
      if (!e || !e.th[t]) return;
      CsSv();
      e.fr = e.fr || {};
      k("light");
      H(CsFrEd(t), "csfr");
    },
    csfrfit() {
      const el = w("#csfr");
      el && (CsFS(el, { s: 1, x: 0, y: 0 }), k("light"));
    },
    csfrfill() {
      const el = w("#csfr");
      if (!el) return;
      const q = CsFF(el);
      CsFS(el, { s: Math.max(1 / q[0], 1 / q[1]), x: 0, y: 0 });
      k("light");
    },
    csfrok() {
      if (!o.cse) return;
      k("light");
      H(CsEd(), "csedit");
    },
    async csdel(t) {
      if (o.confirm !== "csdel" + t) {
        o.confirm = "csdel" + t;
        H(Ln(), "cdedit");
        return;
      }
      o.confirm = null;
      if (!na())
        try {
          await _t("/api/case/del", { id: t });
        } catch {
          /* 23.12: the case left the list here but stayed public in the catalog */
          (k("warn"), tt(a("Не удалось. Проверьте связь.")), Jt === "cdedit" && H(Ln(), "cdedit"));
          return;
        }
      o.cd.csm = (o.cd.csm || []).filter(c => c.id !== t);
      k("ok");
      H(Ln(), "cdedit");
    },
    async csyes() {
      const r = o._csk;
      if (!r) return;
      const qb = w("#csqa"),
        qa = qb && qb.checked ? 1 : 0;
      try {
        const x = await _t("/api/case/ok", { id: r.c.id, yes: 1, qa });
        x && x.st && ((r.c.st = x.st), (r.me = "client"), (r.c.qa = qa));
      } catch {
        tt(a("Не удалось. Проверьте связь."));
        return;
      }
      k("ok");
      tt(a("Спасибо! Кейс опубликован"));
      H(CsOkV(r), "csok");
    },
    async csno() {
      const r = o._csk;
      if (!r) return;
      if (r.c.st === "ok" && o.confirm !== "csno") {
        o.confirm = "csno";
        H(CsOkV(r), "csok");
        return;
      }
      o.confirm = null;
      try {
        const x = await _t("/api/case/ok", { id: r.c.id, yes: 0 });
        x && x.st && (r.c.st = x.st);
      } catch {
        tt(a("Не удалось. Проверьте связь."));
        return;
      }
      k("light");
      H(
        "<h3>" +
          a("Готово") +
          '</h3><p class="muted" style="line-height:1.5">' +
          a("Кейс не будет показан в анкете тренера.") +
          '</p><button class="btn wide" data-a="close">' +
          a("Закрыть") +
          "</button>",
        "csok",
      );
    },
    rmt(t) {
      RmOk() && /^\d\d:\d\d$/.test(t) && ((RM.t = t), (RM.off = 0), RmSv(), k("light"), RmR(), RmSay(RemS(1)));
    },
    rmbot() {
      const u = "https://t.me/" + Yn;
      ht && B.openTelegramLink ? B.openTelegramLink(u) : window.open(u, "_blank");
    },
    rma(t) {
      ((RM.a = RM.a === t ? "" : t), RmSv(), k("light"), RmR(), RemS(1));
    },
    rmoff() {
      ((RM.off = 1), RmSv(), k("light"), RmR(), RemS(1), tt(a("Напоминания о тренировках выключены")));
    },
    rmset() {
      if (!RmOk()) return;
      (k("light"), H("<h3>" + a("Напоминания о тренировках") + "</h3>" + RmB(), "rmset"));
    },
    pshort(t) {
      G.pstart(t);
      const e = o.act;
      if (!e || e.pid !== t || e.sets.length) return;
      const p = o.plans.find(x => x.id === t);
      if (!p) return;
      let kp = p.items.filter(i => !ce(o.ex[i.x])).slice(0, 3);
      kp.length || (kp = p.items.slice(0, 3));
      const ks = kp.map(i => i.x);
      ((e.order = e.order.filter(x => ks.includes(x))),
        (e.plan = e.plan.filter(i => ks.includes(i.x)).map(i => Object.assign(i, { s: ShPk(i.s) }))),
        e.plan.forEach(i => {
          const s = i.s[0] || [0, 10];
          o.draft[i.x] = { w: s[0], r: s[1], wu: s[2] || 0 };
        }));
      const ls = o.hist.length ? Math.max(...o.hist.map(w => w.s)) : 0;
      ((e.short = { r: p.items.map(i => i.x).filter(x => !ks.includes(x)), b: ls && Date.now() - ls <= 14 * 864e5 ? 1 : 0 }),
        (o.openEx = e.order[0]),
        It(),
        A(),
        tt(a("Короткая версия: 3 упражнения, ~20 минут")));
    },
    shmore() {
      const e = o.act;
      if (!e || !e.short) return;
      const p = o.plans.find(x => x.id === e.pid),
        ad = p
          ? (e.short.r || [])
              .slice(0, 2)
              .map(x => p.items.find(i => i.x === x))
              .filter(Boolean)
          : [];
      if (!ad.length) {
        W();
        return;
      }
      for (const i of ad) {
        (e.order.push(i.x), e.plan.push({ x: i.x, s: ShPk(i.s) }));
        const s = ShPk(i.s)[0] || [0, 10];
        o.draft[i.x] = { w: s[0], r: s[1], wu: s[2] || 0 };
      }
      ((e.short.x = ad.length),
        (e.short.r = e.short.r.filter(x => !ad.some(i => i.x === x))),
        (o.openEx = ad[0].x),
        (o.confirm = null),
        W(),
        It(),
        k("medium"),
        A(),
        setTimeout(() => {
          const t = document.querySelector('article.ex[data-ex="' + ad[0].x + '"]');
          t && Ja(t);
        }, 60));
    },
    biotry() {
      const r = w("#bioov");
      r && r.__ld && r.__ld();
    },
    bioclose() {
      mo();
    },
  }));
async function Ag() {
  if (!Ot || !ht) return null;
  let t = null;
  try {
    t = await _t("/api/mplan/mine", {});
  } catch {
    return null;
  }
  if (!t || !Array.isArray(t.list)) return null;
  const e = new Set(o.plans.map(s => s.id)),
    n = [];
  for (const s of t.list) {
    const i = s.plan && s.plan.w;
    if (typeof i != "string") continue;
    let l = [];
    try {
      if (i[0] === "W") {
        const c = await Hn(i.slice(1));
        l = (c && Array.isArray(c.wk) ? c.wk : []).map(Ro).filter(Boolean);
      } else {
        const c = await Xs(i);
        c && (l = [c]);
      }
    } catch {
      continue;
    }
    if (((l = l.filter(c => c.id && !e.has(c.id) && !DXg().has(String(c.id)))), !l.length)) continue;
    l.forEach(c => e.add(c.id));
    let r = "";
    for (const c of l) {
      const p = o.reps.find(d => d.pid && d.pid === c.id);
      if (p) {
        r = Qt(p) || "";
        break;
      }
    }
    (r && !ClR().some(c => I(c.n, r)) && (r = ""), n.push({ at: s.at, who: r, ps: l }));
  }
  return n;
}
/* E = the cloud or the server did not answer: never said as «nothing found» */
function Eg(t, e, n, E) {
  o._plg = t;
  const s = (o.cl || []).map(l => l.n);
  let i = "<h3>🔎 " + a("Поиск планов") + "</h3>" + (e ? "<p>" + a("Восстановлено планов: ") + e + "</p>" : "");
  return (
    t && t.length
      ? ((i +=
          '<p class="muted" style="margin:6px 0 12px">' +
          a("Найдены планы, которые вы отправляли клиентам. Выберите, чей это план, и нажмите «Восстановить».") +
          "</p>"),
        (i += t
          .map((l, r) => {
            const c = l.ps.map(u => u.d).sort(),
              p = z(c[0]),
              d = z(c[c.length - 1]);
            return (
              '<div class="kbnote" style="margin:0 0 10px"><p><b>' +
              p.getDate() +
              " " +
              ie[p.getMonth()] +
              (c.length > 1 ? " – " + d.getDate() + " " + ie[d.getMonth()] : "") +
              " · " +
              TrN(l.ps.length) +
              '</b><br><span class="muted" style="font-size:13px">' +
              l.ps
                .map(u => y(u.n || "—"))
                .slice(0, 6)
                .join(", ") +
              '</span></p><select class="field" id="plg' +
              r +
              '"><option value="">' +
              a("Не восстанавливать") +
              "</option>" +
              s
                .map(
                  u => "<option>" + y(u) + "</option>",
                ) /* 21.12 owner: nothing is preselected — a guessed client restored a plan he did not ask for */
                .join("") +
              "</select></div>"
            );
          })
          .join("")),
        (i += '<button class="btn primary wide" data-a="plrestore">' + a("Восстановить") + "</button>"))
      : e || (i += "<p>" + a(E ? "Не удалось. Проверьте связь." : "Сохранённых частей списка планов не найдено") + "</p>"),
    (i +=
      '<p class="muted" style="font-size:12px;word-break:break-all;margin-top:12px">' +
      y(n || "") +
      '</p><button class="btn wide" style="margin-top:8px" data-a="close">' +
      a("Закрыть") +
      "</button>"),
    i
  );
}
