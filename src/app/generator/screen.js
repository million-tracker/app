const GPF = [
  "w",
  "h",
  "age",
  "sex",
  "act",
  "steps",
  "health",
  "note",
  "goal",
  "lvl",
  "home",
  "bar",
  "wd",
  "days",
  "weeks",
  "wa",
  "wm",
  "sch",
  "st",
  "split",
  "sa",
  "custom",
  "cn",
  "mra",
  "cyc",
  "cyl",
  "ovr",
  "swap",
];
async function GSP(who, gid) {
  if (!String(who || "").trim()) return;
  const L = o.plans.filter(d => I(d.who, who) && d.gen === gid && !d.done).sort((x, v) => (x.date < v.date ? -1 : 1));
  if (!L.length) return;
  if (!Be(who)) return $t("coach", a("Отправлять планы клиентам можно в тарифе «Коуч»."), () => {});
  const cl = '<button class="btn wide" style="margin-top:8px" data-a="close">' + a("Закрыть") + "</button>",
    nCd = L.filter(d => d.items.length && d.items.every(i => ce(o.ex[i.x]))).length,
    rng = TrN(L.length - nCd) + (nCd ? " + " + nCd + " " + a("кардио") : "") + " · " + E(L[0].date) + " – " + E(L[L.length - 1].date);
  if (!Ot || !ht) {
    H(
      "<h3>" +
        a("Программа готова") +
        '</h3><p class="muted" style="margin:8px 0 0">' +
        rng +
        '</p><p class="muted" style="margin:8px 0 0">' +
        a("Тренировки добавлены. Отправка клиенту работает в приложении в Telegram.") +
        '</p><button class="btn primary wide" style="margin-top:16px" data-a="gcuropen" data-x="' +
        y(who) +
        '">📤 ' +
        a("Отправить клиенту") +
        "</button>" +
        cl,
      "gendone",
    );
    return;
  }
  H("<h3>" + a("Готовим ссылку…") + '</h3><p class="muted" style="margin:8px 0 0">' + rng + "</p>", "wait");
  let l = null;
  try {
    L.forEach(Wi);
    await JPw(who, L);
    const pk = "W" + (await Zn(Object.assign({ v: 1, c: we(), wk: L.map(Wi) }, PDCo(who))));
    l = await fs({ k: "w", w: pk });
  } catch (e) {
    ErB(e);
  }
  if (!l) {
    H(
      "<h3>" +
        a("Нет связи с сервером") +
        '</h3><p class="muted" style="margin:8px 0 0">' +
        a("Тренировки добавлены в календарь клиента, но ссылку создать не удалось. Попробуйте ещё раз или отправьте по неделям.") +
        '</p><button class="btn primary wide" style="margin-top:16px" data-a="gsendp" data-x="' +
        y(who + "|" + gid) +
        '">' +
        a("Попробовать ещё раз") +
        '</button><button class="btn wide" style="margin-top:8px" data-a="gcuropen" data-x="' +
        y(who) +
        '">' +
        a("Отправить по неделям") +
        "</button>",
      "err",
    );
    return;
  }
  const OL = L.filter(d => LkA(d).length);
  (L.forEach(d => {
    (LkO(d), (d.sent = Date.now()), delete d.chg, (d.wsid = l));
  }),
    OL.length && Qs(OL[0], 1, OL));
  try {
    Qi(
      who,
      o.plans
        .filter(d => I(d.who, who) && (d.sid || d.wsid))
        .map(d => d.date)
        .sort()
        .pop(),
    );
  } catch {}
  (jt(), A());
  o._ibl = { l: Ye("x" + l), t: a("Программа тренировок") + ": " + rng + ". " + a("Нажмите на ссылку, чтобы добавить их в приложение.") };
  if (await IbS(who, "x" + l)) {
    H(
      "<h3>" +
        a("Программа готова") +
        '</h3><p class="muted" style="margin:8px 0 0">' +
        rng +
        "</p>" +
        IbOk(who) +
        '<button class="btn wide" style="margin-top:14px" data-a="gclient" data-x="' +
        y(who) +
        '">' +
        a("К планам клиента") +
        '</button><button class="btn wide" style="margin-top:8px" data-a="ibshare">' +
        NtT(["Отправить ссылку тоже", "Надіслати також посилання", "Send the link too"]) +
        "</button>" +
        cl,
      "gendone",
    );
    return;
  }
  (H(
    "<h3>" +
      a("Ссылка готова — отправьте её клиенту") +
      '</h3><p class="muted" style="margin:8px 0 0">' +
      rng +
      '</p><p class="muted" style="margin:8px 0 0">' +
      a("Клиент нажмёт на ссылку — и тренировки появятся у него в приложении. Дальнейшие изменения дойдут сами.") +
      '</p><button class="btn wide" style="margin-top:16px" data-a="gclient" data-x="' +
      y(who) +
      '">' +
      a("К планам клиента") +
      "</button>" +
      cl,
    "gendone",
  ),
    $e(Ye("x" + l), a("Программа тренировок") + ": " + rng + ". " + a("Нажмите на ссылку, чтобы добавить их в приложение.")));
}
function PK(t) {
  const m = /^p([mf])([0-2])(mass|loss|dry|recomp)([2-6])$/.exec(t || "");
  if (!m) return;
  try {
    const e = vn();
    ((e.w = 1), sa());
  } catch {}
  ((o.home = "me"),
    (o.tab = "train"),
    A(),
    window.scrollTo(0, 0),
    setTimeout(() => {
      try {
        G.gopen2("auto");
        const g = o.gen;
        if (!g) return;
        const W = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }[m[4]];
        (Object.assign(g, { sex: m[1], lvl: +m[2], goal: m[3], sch: "wd", wd: W.slice(), days: W.length }), ae());
      } catch {}
      tt(a("Настройки с сайта подставлены — добавьте вес, рост и возраст, чтобы Million подобрал веса"));
    }, 350));
}
function NK(t) {
  const m = /^n(\d{2,3})_(\d{3})_(\d{2})_([mf])_([0-3])_([0-7])_([0-2])_(loss|dry|keep|recomp|mass)$/.exec(t || "");
  if (!m) return;
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem("tb_food") || "{}") || {};
  } catch {}
  Object.assign(s, {
    w: m[1],
    h: m[2],
    age: m[3],
    sex: m[4],
    act: +m[5],
    steps: String([4e3, 7500, 11e3, 17e3][+m[5]]),
    tr: +m[6],
    int: +m[7],
    goal: m[8],
  });
  /* the number of the site calculator: without the pace of the first-entry chat */
  delete s.pace;
  delete s.gk;
  try {
    localStorage.setItem("tb_food", JSON.stringify(s));
  } catch {}
  o._calc = null;
  try {
    const e = vn();
    ((e.w = 1), sa());
  } catch {}
  try {
    o.mp.me || ((o.mp.me = ba("me")), mn(o.mp.me));
  } catch {}
  ((o.tab = "food"),
    (o.msel = "me"),
    A(),
    window.scrollTo(0, 0),
    setTimeout(() => {
      try {
        G.mpkbju();
      } catch {}
      (setTimeout(() => {
        const b = document.querySelector('#sheetBody [data-a="mpcalc"]');
        try {
          b && b.click();
        } catch {}
        setTimeout(() => {
          const r = w("#cres");
          r && r.scrollIntoView({ block: "center" });
        }, 250);
      }, 150),
        tt(a("Данные из калькулятора на сайте подставлены — проверьте и сохраните норму")));
    }, 350));
}
function GPK(t) {
  const nm = String(t.who || "").trim(),
    k = o.home === "coach" && Se() ? "c:" + nm.toLowerCase() : "@me";
  if (t._pk === k) return;
  let M = {};
  try {
    M = JSON.parse(localStorage.getItem("tb_genp") || "{}") || {};
  } catch {}
  const keep = p =>
    p === "@me" ||
    (() => {
      try {
        return je().some(n => "c:" + String(n).trim().toLowerCase() === p);
      } catch {
        return !1;
      }
    })();
  if (t._pk && keep(t._pk)) {
    const c = {};
    GPF.forEach(f => (c[f] = t[f] === void 0 ? null : JSON.parse(JSON.stringify(t[f]))));
    M[t._pk] = c;
  }
  if (!t._pk && k === "@me") {
    t._pk = k;
    return;
  }
  const sv = M[k];
  if (t._pk === "c:" && !sv) {
  } else if (sv)
    (delete t.wa,
      delete t.wm,
      GPF.forEach(f => {
        sv[f] !== void 0 && (t[f] = sv[f] === null ? void 0 : JSON.parse(JSON.stringify(sv[f])));
      }));
  else {
    Object.assign(t, {
      w: k === "@me" && o.bw ? String(Math.round(o.bw)) : "",
      h: "",
      age: "",
      sex: "m",
      act: 1,
      steps: "",
      health: [],
      note: "",
      goal: "mass",
      lvl: 1,
      home: !1,
      bar: !1,
      wd: wc[3].slice(),
      days: 3,
      weeks: 6,
      sch: "",
      st: "",
      split: "",
      sa: 0,
      cyc: "",
      cyl: "",
    });
    (delete t.custom, delete t.cn, delete t.mra, delete t.wa, delete t.wm, delete t.ovr, delete t.swap);
  }
  (delete t.pfx, (t._pk = k));
  try {
    localStorage.setItem("tb_genp", JSON.stringify(M));
  } catch {}
}
function GW(t) {
  t.weeks = t.mode === "man" ? +t.wm || 1 : +t.wa || 4;
}
function on() {
  const t =
    o.gen ||
    (o.gen = Object.assign(
      {
        goal: "mass",
        sex: "m",
        lvl: 1,
        days: 3,
        weeks: 6,
        home: !1,
        wd: wc[3].slice(),
        age: "",
        h: "",
        w: o.bw ? String(Math.round(o.bw)) : "",
        act: 1,
        health: [],
        note: "",
      },
      (() => {
        try {
          return JSON.parse(localStorage.getItem("tb_gen") || "{}");
        } catch {
          return {};
        }
      })(),
    ));
  (GPK(t),
    t.mode !== "man" && +t.lvl === 0 && t.split === "my" && ((t.split = ""), (t.sa = 1)),
    rl[t.goal] || (t.goal = "mass"),
    Array.isArray(t.health) || (t.health = []),
    Se() ? t.split && t.split !== "my" && !_n(t.split) && (t.split = "") : (delete t.who, o.home === "coach" && (t.split = "")));
  const e = o.home !== "coach";
  Array.isArray(t.wd) && t.wd.length >= 2 && (t.days = t.wd.length);
  e
    ? (delete t.who, t.split && t.split !== "my" && !_n(t.split) && (t.split = ""))
    : Se()
      ? t.who == null && (t.who = "")
      : (t.mode = "auto");
  GW(t);
  const n = !e && Se();
  if (n && t.who && !(t.pfx && I(t.pfx, t.who))) {
    const f = Ll(String(t.who).trim());
    (f.w && (t.w = String(f.w)),
      f.h && (t.h = String(f.h)),
      f.age && (t.age = String(f.age)),
      f.sex && (t.sex = f.sex),
      f.act != null && f.act !== "" && (t.act = +f.act),
      f.steps && (t.steps = String(f.steps)),
      (t.pfx = String(t.who).trim()));
  }
  const s = (f, b, v, x) =>
      '<div class="seg" style="grid-template-columns:repeat(' +
      (x || v.length) +
      ',1fr)">' +
      v
        .map(
          ([M, _]) =>
            '<button data-a="' + f + '" data-x="' + M + '" aria-pressed="' + (String(b) === String(M)) + '"><b>' + _ + "</b></button>",
        )
        .join("") +
      "</div>",
    i = (f, b, v) =>
      '<label><span class="flabel">' +
      b +
      '</span><input class="field" id="' +
      f +
      '" inputmode="decimal" value="' +
      y(v || "") +
      '" style="font-size:16px"></label>',
    l = e ? "" : o._gsec || "";
  if (t.mode === "man" && (e || Se())) return uh(t, s);
  let r =
    "<h3>" +
    a("Программа тренировок") +
    '</h3><p class="muted" style="margin:6px 0 14px">' +
    a(
      (e || !Se()
        ? "Введите свои данные — и Million составит программу, исходя из них."
        : "Введите данные клиента — и Million составит программу, исходя из них.") + (o._gsep ? "" : " Или составьте программу сами."),
    ) +
    "</p>" +
    (n
      ? ""
      : t.who != null
        ? '<p class="muted" style="font-size:12px;margin:-8px 0 14px">🩺 ' +
          a("Не является медицинской рекомендацией. При заболеваниях и травмах согласуйте программу с врачом.") +
          "</p>"
        : '<div class="kbnote" style="margin:-6px 0 14px"><p>🩺 ' +
          a("Не является медицинской рекомендацией. Чтобы программа была точной, согласуйте её с тренером.") +
          '</p><button class="link" data-a="coaches">🔎 ' +
          a("Найти тренера") +
          " →</button></div>") +
    '<div class="stack" style="gap:14px">' +
    (l === "p" ? (bl(t), _c(t)) : e ? wl(t) + Ga(t, !1, !0) + bl(t, 1) : (Se() ? wl(t) : "") + bl(t)) +
    (l === "s"
      ? ""
      : '<div><b class="glbl">' +
        a("Цель") +
        "</b>" +
        s(
          "ggoal",
          t.goal,
          [
            ["mass", a("Набор массы")],
            ["loss", a("Сбросить вес")],
            ["dry", a("Сушка")],
            ["recomp", a("Рекомпозиция")],
          ],
          2,
        ) +
        "</div>" +
        (GDF(t)
          ? GDS(t)
          : '<div><b class="glbl">' +
            a("Пол") +
            "</b>" +
            s("gsex", t.sex, [
              ["m", a("Мужчина")],
              ["f", a("Женщина")],
            ]) +
            "</div>" +
            "" +
            '<div><b class="glbl">' +
            a(n && t.who ? "Данные клиента" : "Ваши данные") +
            '</b><div class="fform" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
            i("gw", a("Вес, кг"), t.w) +
            i("gh", a("Рост, см"), t.h) +
            i("ga", a("Возраст"), t.age) +
            "</div></div>") +
        '<div><b class="glbl">' +
        a("Бытовая активность") +
        "</b>" +
        s(
          "gact",
          xc(t),
          [
            [0, a("Сидячая")],
            [1, a("Умеренная")],
            [2, a("Активная")],
            [3, a("Очень активная")],
          ],
          2,
        ) +
        '</div><div><b class="glbl">' +
        a("Здоровье: противопоказания и ограничения") +
        '</b><div class="cdchips">' +
        Xu.map(
          ([f, b]) => '<button data-a="ghealth" data-x="' + f + '" aria-pressed="' + t.health.includes(f) + '">' + a(b) + "</button>",
        ).join("") +
        '</div><textarea class="field" id="gnote" rows="2" maxlength="200" aria-label="' +
        a("Другие проблемы со здоровьем, травмы, операции (необязательно)") +
        '" style="margin-top:8px;font:500 15px/1.4 var(--body);resize:vertical">' +
        y(t.note || "") +
        '</textarea></div><div><b class="glbl">' +
        a("Уровень") +
        "</b>" +
        s("glvl", t.lvl, [
          [0, a("Новичок") + "</b><small>" + a("стаж до 1 года") + "</small><b hidden>"],
          [1, a("Средний") + "</b><small>" + a("стаж 1–3 года") + "</small><b hidden>"],
          [2, a("Опытный") + "</b><small>" + a("стаж от 3 лет") + "</small><b hidden>"],
        ]) +
        "</div>") +
    (l === "p"
      ? ""
      : GSw(t) +
        '<div><b class="glbl">' +
        a("Длительность") +
        "</b>" +
        s("gweeks", t.weeks, [
          [1, a("1 нед.")],
          [4, a("4 нед.")],
          [6, a("6 нед.")],
          [8, a("8 нед.")],
        ]) +
        "</div>" +
        '<div><b class="glbl">' +
        a("Первая тренировка") +
        "</b>" +
        GSt(t, s) +
        "</p></div>") +
    (l === "s"
      ? "</div>"
      : '<div><b class="glbl">' +
        a("Где тренируетесь") +
        "</b>" +
        s("ghome", t.home == 2 ? 2 : t.home ? 1 : 0, [
          [0, a("Зал")],
          [1, a("Дома, гантели")],
          [2, a("Дома, свой вес")],
        ]) +
        (t.home == 2
          ? s("gbar", t.bar ? 1 : 0, [
              [0, a("Без турника")],
              [1, a("Есть турник")],
            ]) +
            '<p class="muted" style="font-size:12.5px;margin:6px 0 0;line-height:1.4">' +
            a("Без оборудования: отжимания, приседания, выпады, тяга под столом. Нужны стул и крепкий стол.") +
            "</p>"
          : "") +
        "</div></div>");
  if (l === "s")
    return (
      r +
      (!Ka(t) && t.wd.length !== t.days
        ? '<div class="err" style="margin-top:10px">' + a("Выберите столько дней, сколько тренировок в неделю: ") + t.days + "</div>"
        : '<button class="btn primary wide" style="margin-top:16px" data-a="gsecp">' +
          a("Сохранить сплит → составить программу") +
          "</button>") +
      '<button class="btn wide" style="margin-top:8px" data-a="ghub">' +
      a("Назад") +
      "</button>"
    );
  if (t.health.includes("preg"))
    return (
      (r +=
        '<div class="pct" style="margin-top:16px"><b>' +
        a("Беременность") +
        "</b><span>" +
        a(
          "Во время беременности программу тренировок должен составлять врач или тренер со специальной подготовкой. Автоматическая программа здесь не подходит.",
        ) +
        "</span></div>"),
      r
    );
  if (!Ka(t) && t.wd.length !== t.days)
    return (
      (r += '<div class="err" style="margin-top:10px">' + a("Выберите столько дней, сколько тренировок в неделю: ") + t.days + "</div>"),
      r
    );
  const c = gl(t),
    p = Cc(t),
    d = p.filter(f => f.date < q(dt(z(p[0].date), 7))),
    u = p.filter(f => !f.cardio).length,
    h = p.filter(f => f.cardio).length;
  c.z2
    ? (r +=
        '<div class="pct" style="margin-top:18px;gap:6px"><b>' +
        a("Пульс для кардио") +
        "</b><span>" +
        c.z2[0] +
        "–" +
        c.z2[1] +
        (c.noHiit ? "" : a(", интервалы: ") + c.zh[0] + "–" + c.zh[1]) +
        '</span><small class="muted" style="font-size:12px">' +
        a("Максимальный пульс = 208 − 0,7 × возраст (Tanaka 2001); зона 2 — 60–70 % от него.") +
        "</small></div>")
    : (r +=
        '<p class="muted" style="font-size:13px;margin:14px 2px 0">' +
        a("Заполните вес, рост и возраст — посчитаем калории, белок и пульс для кардио.") +
        "</p>");
  if (!o._gok)
    return (
      r +
      '<button class="btn primary wide gmk0" style="margin-top:18px" data-a="gshow">✨ ' +
      a("Создать программу") +
      "</button>" +
      (o.plans.some(f => f.gen && !f.who)
        ? '<button class="btn danger wide" style="margin-top:8px" data-a="gclear">' +
          (o.confirm === "gclear" ? a("Нажмите ещё раз") : a("Удалить прошлую сгенерированную программу")) +
          "</button>"
        : "")
    );
  r +=
    '<div class="pct gok" style="margin-top:18px;gap:4px;border-color:var(--accent)"><b>✅ ' +
    a("Программа готова") +
    "</b><span>" +
    a("Проверьте тренировки ниже и добавьте их в календарь кнопкой внизу.") +
    '</span></div><h2 style="margin-top:20px">' +
    a("Неделя 1") +
    '</h2><p class="muted" style="font-size:13px;margin:-4px 2px 10px">' +
    a("Нажмите на упражнение, чтобы выбрать другое. Замена применится ко всем неделям программы.") +
    "" +
    (() => {
      const C = d.flatMap(f => f.items.map(i => String(i.c || ""))),
        T = C.some(c => /⚖️ (пробн|trial)/.test(c)),
        Hh = C.some(c => /⚖️ (вес —|вага —|weight from)/.test(c));
      return T || Hh
        ? '<span class="gsl3" style="display:block;margin-top:4px">⚖️ ' +
            a(
              T && Hh
                ? t.who
                  ? "Веса: из отчётов клиента, где они есть; остальные — пробные, уточните на 1-й тренировке."
                  : "Веса: из вашей истории, где она есть; остальные — пробные, уточните на 1-й тренировке."
                : Hh
                  ? t.who
                    ? "Веса взяты из отчётов клиента."
                    : "Веса взяты из вашей истории."
                  : "Веса пробные — уточните на 1-й тренировке. Отдых и подсказки — в самой тренировке.",
            ) +
            "</span>"
        : "";
    })() +
    "</p>" +
    WhyAll(GWhyA(d)) +
    ((PvS = new Set()), "") +
    '<div class="stack">' +
    d
      .map(
        f =>
          '<div class="plan"><div class="eyebrow">' +
          E(f.date) +
          '</div><b style="font-size:17px">' +
          y(f.name.replace(/^[^·]+· /, "")) +
          '</b><ol class="plan-list">' +
          f.items
            .map((b, v) => {
              if (b.cardio) return "<li><b>❤️ " + y(b.name) + '</b><span class="muted" style="font-size:14px">' + y(b.c) + "</span></li>";
              const x = b.s.filter(M => !M[2]);
              return (
                '<li class="gsw" data-a="gswap" data-x="' +
                y(b.orig || b.name) +
                '"><b>' +
                (v + 1) +
                ". " +
                (b.ss ? '<i class="chn">⛓</i> ' : "") +
                y(b.name) +
                (b.orig ? ' <span class="gswm">' + a("ваш выбор") + "</span>" : "") +
                ' <span class="fpen">✎</span></b><span class="muted" style="font-size:14px">' +
                '<b class="gsl1">' +
                x.length +
                " × " +
                x[0][1] +
                (x[0][0] > 0 ? " · " + Nt(x[0][0]) + " " + Z() : "") +
                (b.s.length > x.length ? " · " + a("+ разминка") : "") +
                "</b>" +
                "</span>" +
                (PvS.has(b.name) ? "" : (PvS.add(b.name), PvT(o.ex.indexOf(b.name), GWho()))) +
                "</li>"
              );
            })
            .join("") +
          "</ol></div>",
      )
      .join("") +
    "</div>";
  {
    const f = {},
      b =
        t.who != null
          ? () => 0
          : Or(o.hist.map(x => ({ sets: x.sets.filter(M => !M[3]).map(M => ({ n: o.ex[M[0]], w: +M[1] || 0, r: +M[2] || 0 })) })));
    d.forEach(x =>
      x.items.forEach(M => {
        if (M.cardio) return;
        const _ = M.s.filter(U => !U[2]);
        let j = 0,
          N = 0;
        (_.forEach(U => {
          const D = ji(b, M.name, +U[0] || 0);
          D != null && ((j += D), N++);
        }),
          Li(
            f,
            M.name,
            _.length,
            _.reduce((U, D) => U + (+D[0] || 0) * (+D[1] || 0), 0),
            j,
            N,
            _.reduce((U, D) => U + (+D[1] || 0), 0),
          ));
      }),
    );
    const v = Ho(f);
    v.length &&
      (r +=
        '<div class="mgs mgbox"><div class="mgs-h"><b>' +
        a("Рабочие подходы и тоннаж в неделю по мышцам") +
        "</b><span>" +
        a("неделя 1") +
        "</span></div>" +
        Pi(v, !0) +
        (v.some(x => !(x.t > 0))
          ? '<p class="gnote" style="margin-top:6px">' + a("«—» — вес ещё не указан: тоннаж появится, когда впишете рабочие веса.") + "</p>"
          : "") +
        "</div>");
  }
  const m = sh(t, c, d);
  return (
    (r +=
      '<div class="pct" style="margin-top:14px;gap:8px"><b>' +
      a("Советы тренера") +
      "</b>" +
      ["Тренировки и нагрузка", "Восстановление и ежедневная активность", "Контроль прогресса", "Здоровье"]
        .map((h, g) => {
          const q = m.filter(f => f.g === g);
          return q.length
            ? '<div class="ctg"><b class="ctgh">' +
                a(h) +
                "</b><ul>" +
                q
                  .map(f => {
                    const k = f.s.indexOf(": ");
                    return "<li>" + (k > 0 && k < 48 ? "<b>" + y(f.s.slice(0, k + 1)) + "</b> " + y(f.s.slice(k + 2)) : y(f.s)) + "</li>";
                  })
                  .join("") +
                "</ul></div>"
            : "";
        })
        .join("") +
      (t.health.length || t.note
        ? '<span class="muted" style="font-size:12px">' +
          a("Программа учитывает отмеченные ограничения, но не заменяет консультацию врача.") +
          "</span>"
        : "") +
      '</div><p class="muted" style="font-size:13px;margin:10px 2px 0">' +
      (p.some(f => f.items.some(b => b.s.some(v => v[0] > 0)))
        ? a(
            t.who
              ? "Веса — из отчётов клиента, где они есть; остальные пробные, по его весу тела. "
              : "Веса подобраны по вашей истории тренировок. ",
          )
        : a("Веса впишите в первой тренировке — потом пересоздайте программу, и веса подберутся по истории. ")) +
      (t.weeks < 2
        ? a("План на 1 неделю: в следующий раз можно создать новую неделю или перенести изменения на следующие недели.")
        : a("Нагрузка растёт каждую неделю") + (t.weeks >= 6 ? a(", последняя неделя — разгрузочная.") : ".")) +
      '</p><button class="btn primary wide" style="margin-top:14px" data-a="gmake"' +
      (o.home === "coach" && Se() && String(t.who || "").trim()
        ? ' data-x="send">' + a("Добавить и отправить")
        : ">" + a("Добавить в календарь")) +
      " · " +
      TrN(u) +
      (h ? " + " + h + " " + a("кардио") : "") +
      "</button>"),
    o.plans.some(f => f.gen && !f.who) &&
      (r +=
        '<button class="btn danger wide" style="margin-top:8px" data-a="gclear">' +
        (o.confirm === "gclear" ? a("Нажмите ещё раз") : a("Удалить прошлую сгенерированную программу")) +
        "</button>"),
    r
  );
}
function oh(t, e) {
  (!Array.isArray(t.custom) || !t.custom.length) && (t.custom = qo.map(n => n.slice()));
  const W = t.custom.filter(n => n[0] !== "_r").length;
  let K = 0;
  return (
    '<div class="myspl"><span class="muted" style="font-size:12.5px;line-height:1.4">' +
    a("Отметьте мышцы для каждого дня — упражнения подберём сами, с учётом уровня и ограничений здоровья.") +
    "</span>" +
    t.custom
      .map((n, s) =>
        n[0] === "_r"
          ? Ka(t)
            ? '<div class="myday myrest"><div class="myday-h"><b>' +
              a("День") +
              " " +
              (s + 1) +
              '</b><span class="myrl">😴 ' +
              a("Отдых") +
              '</span><button data-a="gcdel" data-x="' +
              s +
              '" aria-label="' +
              a("Удалить день") +
              '">×</button></div></div>'
            : ""
          : (K++,
            (() => {
              const au = bc
                  .filter(i => n.includes(i))
                  .map(i => Cn[i][0][e])
                  .join(" · "),
                cn = (t.cn && t.cn[s]) || "";
              return (
                '<div class="plan gmday myc' +
                (n.length ? "" : " bad") +
                '"><div class="eyebrow" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span>' +
                a("Тренировка") +
                " " +
                K +
                "/" +
                W +
                "</span>" +
                (W > 1
                  ? '<button class="gmx" data-a="gcdel" data-x="' + s + '" aria-label="' + a("Удалить тренировку") + '">×</button>'
                  : "") +
                '</div><input class="field" id="gcn_' +
                s +
                '" data-auto="' +
                y(au) +
                '" maxlength="60" value="' +
                y(cn || au) +
                '" placeholder="' +
                a("Название, например: Ноги и ягодицы") +
                '" style="font:700 16px var(--body)"><div class="cdchips gmmg">' +
                bc
                  .map(
                    i =>
                      '<button data-a="gcmg" data-x="' +
                      s +
                      ":" +
                      i +
                      '" aria-pressed="' +
                      n.includes(i) +
                      '">' +
                      y(Cn[i][0][e]) +
                      "</button>",
                  )
                  .join("") +
                '</div><p class="muted" style="font-size:12.5px;margin:2px 2px 0;line-height:1.4">' +
                a("Упражнения, подходы и веса подберёт Million — потом любое можно заменить.") +
                "</p></div>"
              );
            })()),
      )
      .join("") +
    (t.custom.length < 12
      ? '<div class="mybtns"><button class="addex" data-a="gcadd">+ ' +
        a("Тренировка") +
        "</button>" +
        (Ka(t) ? '<button class="addex" data-a="gcrest">😴 ' + a("День отдыха") + "</button>" : "") +
        "</div>"
      : "") +
    "</div>"
  );
}
function Gcal(t, n) {
  let SC;
  try {
    SC = gSch(t, ll(t), gS0(t));
  } catch {
    return "";
  }
  if (!SC.length) return "";
  let S = SC.map(x => ({ d: x.d, nm: String((Ua[x.key] && Ua[x.key][0][n]) || "") })),
    nc = 0;
  try {
    const CP = Cc(t);
    CP.length && ((S = CP.map(p => ({ d: z(p.date), nm: String(p.name || "") }))), (nc = CP.filter(p => p.cardio).length));
  } catch {}
  const L = new Date(S[S.length - 1].d),
    f = new Date(S[0].d);
  return (
    '<div class="gcal"><b class="glbl" style="margin:6px 0 0">' +
    a("Как ляжет в календарь") +
    "</b>" +
    GMon(S, 1) +
    '<span class="muted" style="font-size:12.5px;line-height:1.4">' +
    a("Всего") +
    " " +
    TrN(S.length - nc) +
    (nc ? " + " + nc + " " + a("кардио") : "") +
    " · " +
    E(q(f)) +
    " – " +
    E(q(L)) +
    (Ka(t) ? " · 🔄 " + a("без привязки к дням недели") : "") +
    "</span></div>"
  );
}
function GMon(S, pk) {
  if (!S.length) return "";
  const td = new Date();
  td.setHours(0, 0, 0, 0);
  const z0 = d => {
      const x = new Date(d);
      return (x.setHours(0, 0, 0, 0), x);
    },
    M = new Map(S.map(x => [+z0(x.d), x.nm])),
    first = z0(S[0].d),
    last = z0(S[S.length - 1].d),
    loc = Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU";
  let h = '<div class="gcmonths">';
  for (let m = new Date(first.getFullYear(), first.getMonth(), 1); m <= last; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    const end = new Date(m.getFullYear(), m.getMonth() + 1, 0),
      gs = dt(m, -((m.getDay() + 6) % 7)),
      ge = dt(end, 6 - ((end.getDay() + 6) % 7)),
      mn = m.toLocaleDateString(loc, { month: "long" });
    h +=
      '<div class="week"><div class="week-head" style="grid-template-columns:1fr"><b>' +
      y(mn.charAt(0).toUpperCase() + mn.slice(1)) +
      " " +
      m.getFullYear() +
      '</b></div><div class="mgrid" style="margin-top:6px">' +
      le.map(w => '<span class="wh">' + w + "</span>").join("");
    for (let d = new Date(gs); d <= ge; d = dt(d, 1)) {
      const out = d.getMonth() !== m.getMonth(),
        nm = out ? "" : M.get(+d) || "",
        sn = nm ? nm.replace(/^(Тиж\.|Нед\.|Wk) \d+ · /, "").split(/ \+ | · /)[0] : "";
      h +=
        '<span class="mday' +
        (out ? " out" : "") +
        (d < td ? " past" : "") +
        (+d == +td ? " today" : "") +
        (nm ? " gcw" : "") +
        '"' +
        (pk && !out && d >= td ? ' data-a="gst" data-x="' + q(d) + '"' : "") +
        ">" +
        d.getDate() +
        (nm ? '<span class="gcn">' + y(sn).replace(/(\S{6})(\S{3,})/g, "$1&shy;$2") + "</span>" : '<span class="dots"></span>') +
        "</span>";
    }
    h += "</div></div>";
  }
  return h + "</div>";
}
function GmS(t) {
  const e = Je(t),
    l = Ss(t),
    R = [],
    td = new Date();
  td.setHours(0, 0, 0, 0);
  if (!e.length) return R;
  if (l) {
    const b0 = gS0(t) || dt(td, 1);
    let m = 0;
    for (let f = 0; f < t.weeks * 7; f++) l[f % l.length] !== "_r" && R.push({ wk: Math.floor(f / 7), di: m++ % e.length, d: dt(b0, f) });
    return R;
  }
  const wd = t.wd && t.wd.length ? t.wd : [0, 2, 4];
  return gSch(
    Object.assign({}, t, { days: wd.length, wd }),
    e.map((x, i) => i),
    gS0(t),
  ).map((x, k) => ({ wk: x.C, di: k % e.length, d: x.d }));
}
function GcalM(t) {
  const e = Je(t),
    S = GmS(t);
  if (!S.length) return "";
  const L = S[S.length - 1].d;
  return (
    '<div class="pct mancal" style="margin-top:12px"><div class="gcal"><b class="glbl" style="margin:0">' +
    a("Как ляжет в календарь") +
    "</b>" +
    GMon(
      S.map(x => ({ d: x.d, nm: (e[x.di] && e[x.di].n) || a("Тренировка") + " " + (x.di + 1) })),
      1,
    ) +
    '<span class="muted" style="font-size:12.5px;line-height:1.4">' +
    a("Всего") +
    " " +
    TrN(S.length) +
    " · " +
    E(q(S[0].d)) +
    " – " +
    E(q(L)) +
    (Ss(t) ? " · 🔄 " + a("без привязки к дням недели") : "") +
    "</span></div></div>" +
    (() => {
      const N = new Set(S.map(x => x.di)).size;
      if (N >= e.length) return "";
      const pw = S.length / Math.max(1, +t.weeks || 1),
        nw = Math.ceil(e.length / Math.max(1, pw)),
        W = [1, 4, 6, 8].find(v => v >= nw);
      return (
        '<p class="gcwarn">⚠️ ' +
        a("В календарь попадут тренировки 1–") +
        N +
        " " +
        a("из ") +
        e.length +
        "." +
        (W && W > (+t.weeks || 1)
          ? " " + a("Чтобы вошли все, увеличьте длительность до ") + W + " " + a("нед.") + " " + a("в «Параметрах программы».")
          : "") +
        "</p>"
      );
    })()
  );
}
function GDF(t) {
  if (o._gde) return !1;
  if (o._gdo == null) {
    let ok =
      +String(t.w || "").replace(",", ".") > 0 &&
      +String(t.h || "").replace(",", ".") > 0 &&
      +t.age > 0 &&
      (t.sex === "m" || t.sex === "f");
    o._gdo = ok ? 1 : 0;
  }
  return o._gdo === 1;
}
function GDS(t) {
  const L = bn[Q] ?? 0,
    sx = (t.sex === "f" ? ["Ж", "Ж", "F"] : ["М", "Ч", "M"])[L];
  return (
    '<div><b class="glbl">' +
    a(o.home === "coach" && t.who ? "Данные клиента" : "Ваши данные") +
    '</b><button class="gdsum" data-a="gdedit"><span>' +
    y(String(t.w)) +
    " " +
    a("кг") +
    " · " +
    y(String(t.h)) +
    " " +
    a("см") +
    " · " +
    y(String(t.age)) +
    " · " +
    sx +
    "</span><i>✎</i></button></div>"
  );
}
function GMB(t, e) {
  const L = (f, b, v) =>
    '<label><span class="flabel">' +
    b +
    '</span><input class="field" id="' +
    f +
    '" inputmode="decimal" value="' +
    y(v || "") +
    '" style="font-size:16px"></label>';
  return (
    (GDF(t)
      ? GDS(t)
      : '<div><b class="glbl">' +
        a(o.home === "coach" && t.who ? "Данные клиента" : "Ваши данные") +
        '</b><div class="fform" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
        L("gw", a("Вес, кг"), t.w) +
        L("gh", a("Рост, см"), t.h) +
        L("ga", a("Возраст"), t.age) +
        '</div></div><div><b class="glbl">' +
        a("Пол") +
        "</b>" +
        e("gsex", t.sex, [
          ["m", a("Мужчина")],
          ["f", a("Женщина")],
        ]) +
        "</div>") +
    '<div><b class="glbl">' +
    a("Первая тренировка") +
    "</b>" +
    GSt(t, e) +
    "</p></div>"
  );
}
document.addEventListener("input", e => {
  const t = e.target;
  if (!t || !t.classList || !t.classList.contains("kcvi")) return;
  o._kcvL = t.value;
  const b = t.closest(".kcv"),
    v = +String(t.value).replace(",", ".") || 0,
    x = b && b.querySelector(".kcvo");
  x && (x.textContent = at(Math.round(v * 0.45359237 * 10) / 10));
});
function GSt(t, X) {
  const td = new Date();
  td.setHours(0, 0, 0, 0);
  const loc = Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU",
    isD = /^\d{4}-\d{2}-\d{2}$/.test(t.st || "") && z(t.st) >= td,
    nx = (() => {
      try {
        const S = gSch(Object.assign({}, t, { st: "sched" }), ll(t), null);
        return q(S[0] ? S[0].d : dt(td, 1));
      } catch {
        return q(dt(td, 1));
      }
    })(),
    D = isD ? t.st : t.st === "sched" ? nx : "",
    fm = x => z(x).toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" }),
    cy = t.mode === "man" ? Ss(t) : Ka(t),
    F = (() => {
      if (cy || D) return "";
      try {
        const S = t.mode === "man" ? GmS(t) : gSch(t, ll(t), gS0(t));
        return S[0] ? q(S[0].d) : "";
      } catch {
        return "";
      }
    })(),
    FL = F ? (F === q(td) ? "Сегодня" : F === q(dt(td, 1)) ? "Завтра" : "") : "";
  return (
    X("gst", D || "now", [
      ["now", F ? (FL ? a(FL) : a("Ближайший день")) : a(new Date().getHours() >= 21 ? "Завтра" : "Сегодня")],
      [D || nx, "📅 " + (D ? fm(D) : a("Выбрать дату"))],
    ]) +
    '<p class="muted" style="font-size:12.5px;margin:6px 2px 0">' +
    (D
      ? a("Первая тренировка") + " — " + fm(D)
      : F
        ? a("Первая тренировка") + " — " + (FL ? a(FL).toLowerCase() : fm(F).replace(/\.$/, ""))
        : a("Первая тренировка — сразу")) +
    ", " +
    a(cy ? "дальше — подряд по кругу." : "дальше по выбранным дням.") +
    " " +
    a("Дату можно выбрать в календаре ниже.")
  );
}
function GmR(t, c) {
  const r = Array.isArray(t.mra) ? t.mra : [],
    m = +r[c] || 0;
  let p = c + 1,
    h = "";
  for (let j = 0; j < c; j++) p += +r[j] || 0;
  for (let k = 0; k < m; k++)
    h +=
      '<div class="myday myrest"><div class="myday-h"><b>' +
      a("День") +
      " " +
      (p + k + 1) +
      '</b><span class="myrl">😴 ' +
      a("Отдых") +
      '</span><button data-a="gmrd" data-x="' +
      c +
      '" aria-label="' +
      a("Удалить день") +
      '">×</button></div></div>';
  return h;
}
function GSw(t, M) {
  const C = M ? !!Ss(t) : Ka(t),
    hs = '<p class="muted" style="font-size:12.5px;margin:8px 2px 0;line-height:1.4">';
  return (
    '<div><b class="glbl">' +
    a("Расписание") +
    "</b>" +
    (!M && +t.lvl === 0 && !C
      ? ""
      : '<div class="seg" style="grid-template-columns:1fr 1fr"><button data-a="gsch" data-x="wd" aria-pressed="' +
        !C +
        '">📅 ' +
        a("По дням недели") +
        '</button><button data-a="gsch" data-x="cyc" aria-pressed="' +
        C +
        '">🔄 ' +
        a("По кругу") +
        "</button></div>") +
    (C
      ? hs +
        a(
          "Тренировки и дни отдыха идут подряд по кругу, без привязки к дням недели — так можно сделать сплит на 8, 10 или 12 дней. Дни отдыха добавьте в «Мой сплит» ниже.",
        ) +
        "</p>"
      : '<div class="seg" style="grid-template-columns:repeat(7,1fr);margin-top:8px">' +
        le
          .map((r, c) => '<button data-a="gwd" data-x="' + c + '" aria-pressed="' + t.wd.includes(c) + '"><b>' + r + "</b></button>")
          .join("") +
        "</div>" +
        hs +
        a(
          M || t.split === "my"
            ? "Тренировки «Моего сплита» идут по кругу по выбранным дням: если тренировок больше, чем дней, сплит продолжится на следующей неделе."
            : "Тренировки идут по кругу по выбранным дням: если тренировок больше, чем дней, сплит продолжится на следующей неделе.",
        ) +
        "</p>") +
    "</div>"
  );
}
function GVS(t) {
  let D;
  try {
    D = Ec(Object.assign({}, t, { weeks: 1, cyc: "" }));
  } catch {
    return "";
  }
  const MJ = t.sex === "f" ? ["back", "quad", "ham", "glute"] : ["chest", "back", "quad", "ham"],
    V = {},
    F = {};
  for (const d of D) {
    if (d.cardio) continue;
    const seen = new Set();
    for (const i of d.items) {
      if (i.cardio) continue;
      const g = Oe(i.name);
      if (!MJ.includes(g)) continue;
      V[g] = (V[g] || 0) + i.s.filter(z => !z[2]).length;
      seen.add(g);
    }
    seen.forEach(g => (F[g] = (F[g] || 0) + 1));
  }
  const vs = Object.values(V).filter(x => x >= 3),
    fs = Object.keys(V)
      .filter(g => V[g] >= 3)
      .map(g => F[g]);
  if (!vs.length) return "";
  const rg = A => {
      const lo = Math.min(...A),
        hi = Math.max(...A);
      return lo === hi ? String(lo) : lo + "–" + hi;
    },
    tg = (t.health || []).includes("heart") || (+t.age || 0) >= 55 ? "6–10" : ["6–10", "10–15", "12–20"][t.lvl] || "10–15";
  return (
    '<div class="gvs"><b>📊 ' +
    a("Объём за неделю") +
    "</b><span>" +
    rg(vs) +
    " " +
    a("рабочих подходов на крупную мышцу") +
    " · " +
    a("каждая мышца") +
    " — " +
    rg(fs) +
    "× " +
    a("в неделю") +
    "</span><small>" +
    a("Ориентир по мета-анализам для вашего уровня") +
    ": " +
    tg +
    " " +
    a("подходов") +
    " · " +
    a("2 раза в неделю") +
    (Math.min(...fs) < 2
      ? " · " + a("лучше 2 раза в неделю: отметьте мышцу ещё в одной тренировке")
      : Math.min(...vs) < +tg.split("–")[0] - 2 && t.days < 6
        ? " · " + a("чтобы добрать объём, добавьте тренировочный день")
        : "") +
    "</small></div>"
  );
}
function GSum(t, man) {
  const P = [];
  try {
    if (!man) {
      const G = { mass: "Набор массы", loss: "Сбросить вес", dry: "Сушка", recomp: "Рекомпозиция" }[t.goal];
      G && P.push(a(G));
    }
    +String(t.w || "").replace(",", ".") > 0 &&
      +String(t.h || "").replace(",", ".") > 0 &&
      P.push(t.w + " " + a("кг") + " · " + t.h + " " + a("см") + (+t.age > 0 ? " · " + t.age : ""));
    const C = man ? !!Ss(t) : Ka(t);
    P.push(
      C
        ? a("По кругу")
        : (t.wd || [])
            .slice()
            .sort((x, z) => x - z)
            .map(d => le[d])
            .join(" "),
    );
    t.weeks && P.push(t.weeks + " " + a("нед."));
    !man && t.lvl != null && P.push(a(["Новичок", "Средний", "Опытный"][t.lvl] || ""));
  } catch {}
  return P.filter(Boolean).join(" · ");
}
function GCol(sb, F, man, L, desc) {
  try {
    const t = o.gen;
    if (!t || o._gsec) return;
    L = L.filter(x => x && x.parentElement === F && !x.classList.contains("kbnote"));
    if (L.length < 2) return;
    const md = man ? "man" : "auto";
    o._gsoM = o._gsoM || {};
    const done = man
      ? Je(t).some(d => {
          try {
            return Ms(d).length > 0;
          } catch {
            return !1;
          }
        })
      : !!(GDF(t) && sb.querySelector(":scope>h2"));
    o._gsoM[md] == null && (o._gsoM[md] = done ? 0 : 1);
    if (!done) return;
    const op = o._gsoM[md] === 1,
      X = document.createElement("div");
    X.className = "gset" + (op ? " open" : "");
    X.dataset.m = md;
    X.innerHTML =
      '<button class="gset-h" data-a="gsetT" aria-expanded="' +
      op +
      '"><span><b>⚙️ ' +
      a("Параметры программы") +
      "</b><small>" +
      y(GSum(t, man)) +
      '</small></span><i aria-hidden="true"></i></button><div class="gset-b"></div>';
    F.insertBefore(X, L[0]);
    const B2 = X.lastChild;
    L.forEach(x => B2.appendChild(x));
    desc && desc.parentElement && desc.remove();
    const kb = sb.querySelector(":scope>.kbnote");
    if (kb) {
      const p = kb.querySelector("p");
      (p && (p.textContent = "🩺 " + a("Не является медицинской рекомендацией.")), kb.classList.add("kbmini"));
    }
    sb.querySelectorAll(".gmhint").forEach(x => x.remove());
    {
      const gc = sb.querySelector(".gcur"),
        hh = gc && gc.querySelector(".gcur-h");
      if (hh && gc.children.length > 1) {
        o._gcuro == null && (o._gcuro = o._gsoM[md]);
        hh.dataset.a = "gcurT";
        hh.setAttribute("role", "button");
        gc.classList.add("gcurc");
        o._gcuro === 1 || gc.classList.add("gcurcl");
      }
    }
    {
      const h3 = sb.querySelector(":scope>h3"),
        ip = h3 && h3.nextElementSibling;
      ip && ip.matches("p.muted") && ip.remove();
    }
    const mc = sb.querySelector(".mancal");
    if (mc) {
      o._gcalo == null && (o._gcalo = o._gsoM[md]);
      const lb = mc.querySelector(".gcal>.glbl");
      if (lb) {
        const bt = document.createElement("button");
        bt.className = "gcal-h";
        bt.dataset.a = "gcalT";
        bt.setAttribute("aria-expanded", String(o._gcalo === 1));
        bt.innerHTML = "<span>📅 " + lb.innerHTML + '</span><i aria-hidden="true"></i>';
        lb.replaceWith(bt);
        mc.classList.add("calc");
        o._gcalo === 1 || mc.classList.add("calcl");
      }
    }
  } catch (x) {
    console.error(x);
  }
}
function GL() {
  const sb = w("#sheetBody");
  if (!sb) return;
  const F = sb.querySelector(":scope>.stack");
  if (!F || !F.querySelector('[data-a="gmode"]')) return;
  const blk = q2 => {
      const x = F.querySelector(q2);
      if (!x) return null;
      let c = x;
      for (; c && c.parentElement !== F;) c = c.parentElement;
      return c;
    },
    rm = x => x && x.remove(),
    man = !!sb.querySelector('[data-a="gman"]');
  const CK = F.querySelector(".glock"),
    CG = null,
    CT = () => {
      const tp = document.createElement("div");
      tp.className = "gclient";
      if (CK) {
        tp.appendChild(CK);
        CG && tp.appendChild(CG);
      } else {
        const gw = F.querySelector("#gwho:not([type=hidden])");
        if (!gw) return;
        const lb = gw.previousElementSibling && gw.previousElementSibling.matches(".glbl") ? gw.previousElementSibling : null,
          pl = gw.nextElementSibling && gw.nextElementSibling.matches(".addpills") ? gw.nextElementSibling : null,
          gc = (pl || gw).nextElementSibling && (pl || gw).nextElementSibling.matches(".gcur") ? (pl || gw).nextElementSibling : null;
        [lb, gw, pl, gc].forEach(x => x && tp.appendChild(x));
      }
      F.prepend(tp);
      [...F.children].forEach(x => x.tagName === "DIV" && !x.className && !x.children.length && !x.textContent.trim() && x.remove());
    };
  const mode0 = blk('[data-a="gmode"]'),
    mode = o._gsep ? null : mode0;
  if (o._gsep && mode0) {
    const h = sb.querySelector(":scope>h3");
    h && (h.textContent = a(man ? "Составлю сам" : "Million составит"));
  }
  const desc = mode0 && mode0.nextElementSibling && mode0.nextElementSibling.matches("p.muted") ? mode0.nextElementSibling : null;
  o._gsep && mode0 && mode0.remove();
  rm(F.querySelector(":scope>.gcur"));
  rm(blk('[data-a="gdays"]'));
  const data = blk("#gw") || blk(".gdsum"),
    sex = blk('[data-a="gsex"]'),
    cyc = blk("#gcyc"),
    lvl = blk('[data-a="glvl"]'),
    goal = blk('[data-a="ggoal"]'),
    hl = blk('[data-a="ghealth"]'),
    wdb = blk('[data-a="gsch"]') || blk('[data-a="gwd"]') || F.querySelector(":scope>.kbnote"),
    wk = blk('[data-a="gweeks"]'),
    st = blk('[data-a="gst"]:not(.mday)'),
    sp = F.querySelector(":scope>.pct");
  if (man) {
    rm(F.querySelector(".gcur"));
    [mode, data, sex, cyc, wdb, wk, st, desc, sp].forEach(x => x && F.appendChild(x));
    GCol(sb, F, 1, [data, sex, cyc, wdb, wk, st, sp], desc);
    CT();
    return;
  }
  CK && sb.querySelectorAll(".gcur").forEach(x => x.remove());
  rm(blk('[data-a="gact"]'));
  rm(blk('[data-a="ghome"]'));
  [mode, data, sex, cyc, lvl, goal, hl, wdb, wk, desc, sp].forEach(x => x && F.appendChild(x));
  if (sp && st) {
    const gc = sp.querySelector(".gcal");
    gc ? sp.insertBefore(st, gc) : sp.appendChild(st);
  }
  GCol(sb, F, 0, [data, sex, cyc, lvl, goal, hl, wdb, wk], desc);
  const nx = F.nextElementSibling;
  nx && nx.matches("p.muted") && nx.nextElementSibling && nx.nextElementSibling.tagName === "H2" && sb.insertBefore(nx, F);
  rm(sb.querySelector(":scope>.mgs"));
  CT();
}
function Hc(t) {
  const e = llO(Object.assign({}, t, { split: "" })).join(","),
    n = Go.find(s => s[4].join(",") === e);
  return n ? n[0] : t.sex === "f" ? "wfb" : "fb2";
}
function Wo(t) {
  return (
    '<div class="glock"><span class="clav">' +
    y(us(t.who)) +
    hs(Ve(t.who)) +
    '</span><div style="flex:1;min-width:0"><div class="eyebrow">' +
    a("Программа клиента") +
    "</div><b>" +
    y(t.who) +
    '</b></div><input type="hidden" id="gwho" value="' +
    y(t.who) +
    '"></div>'
  );
}
const io = t => !!(t && t.lock && t.who != null && I(t.lock, t.who));
/* weekdays the program was saved with («Складу сам», not a floating cycle); null = unknown, count them from the dates */
function GkW(l) {
  const b = l.find(v => typeof v.gk === "string" && v.gk[10] === "|");
  if (!b) return null;
  try {
    const [W, c] = JSON.parse(b.gk.slice(11));
    return !c && Array.isArray(W) && W.length && W.every(x => Number.isInteger(x) && x >= 0 && x < 7) ? W.slice() : null;
  } catch {
    return null;
  }
}
function ml(t) {
  const e = b => (t ? I(b.who, t) : !b.who),
    n = o.plans.filter(e).sort((b, v) => (b.date < v.date ? -1 : 1));
  if (!n.length) return null;
  const s = q(new Date()),
    i = new Map();
  for (const b of n) b.gen && (i.has(b.gen) || i.set(b.gen, []), i.get(b.gen).push(b));
  let l = null;
  const r = [...i.values()].map(b => ({ a: b, s: b[0].date, e: b[b.length - 1].date })),
    c = r.filter(b => b.e >= s).sort((b, v) => (b.s < v.s ? -1 : 1))[0];
  if ((c && (l = c.a), !l)) {
    const b = n.filter(v => !v.gen && v.date >= q(dt(new Date(), -28))),
      g = r.length ? r.sort((x, v) => (x.e < v.e ? 1 : -1))[0] : null;
    b.length && (!g || b[b.length - 1].date > g.e) ? (l = b) : g && (l = g.a);
  }
  if (!l) {
    const b = n[n.length - 1].date;
    l = n.filter(v => v.date >= q(dt(z(b), -28)));
  }
  const p = b =>
      b.gen && b.gd != null
        ? "\u0001" + b.gd
        : (b.name || "").replace(/^(Тиж\.|Нед\.|Wk) \d+ · /, "").trim() || b.items.map(v => o.ex[v.x] || "").join("|"),
    d = new Map(),
    F = x => x.date >= s && !x.done;
  /* 29.12: a workout the coach moved counts by its own day of the program (gk = natural date | weekdays), else a repeated save lost his moves */
  const nd = b => (typeof b.gk === "string" && b.gk.slice(0, 10) >= s ? b.gk.slice(0, 10) : b.date);
  for (const b of l) {
    const v = p(b),
      c0 = d.get(v);
    if (!c0) {
      d.set(v, b);
      continue;
    }
    F(b) ? (!F(c0) || nd(b) < nd(c0)) && d.set(v, b) : !F(c0) && b.date > c0.date && d.set(v, b);
  }
  const u = [...d.values()].slice(0, 10).sort((b, v) => (nd(b) < nd(v) ? -1 : 1)),
    h = u.length ? u : l.filter(b => b.date < q(dt(z(l[0].date), 7))),
    m = GkW(l) || [...new Set(h.map(b => (z(b.date).getDay() + 6) % 7))].sort((b, v) => b - v),
    f = l.filter(b => b.date < s || b.done).length;
  return {
    ps: l,
    tpl: u,
    wd: m,
    s: l[0].date,
    e: l[l.length - 1].date,
    past: f,
    gen: !!l[0].gen,
    weeks: Math.max(1, Math.round((z(l[l.length - 1].date) - z(l[0].date)) / 6048e5) + 1),
  };
}
function Tc(t) {
  const e = bn[Q] ?? 0;
  if (t.mode === "man") {
    const s = t.msp && t.msp !== "my" && _n(t.msp);
    return s
      ? s[1 + e]
      : Je(t)
          .map((i, l) => i.n || a("Тренировка") + " " + (l + 1))
          .join(" / ");
  }
  const n = t.split && t.split !== "my" && _n(t.split);
  return n ? n[1 + e] : a("Свой сплит");
}
function _c(t) {
  return (
    (io(t) ? Wo(t) : "") +
    '<div class="gsum"><div style="flex:1;min-width:0"><div class="eyebrow">' +
    a("Сплит") +
    "</div><b>" +
    y(Tc(t)) +
    '</b><small class="muted">' +
    (Ka(t) ? a("плавающий цикл") : t.wd.map(e => le[e]).join(" ")) +
    " · " +
    t.weeks +
    " " +
    a("нед.") +
    '</small></div><button class="link" data-a="gsecs">' +
    a("Изменить") +
    "</button></div>"
  );
}
function fl(t) {
  const e = o.gen,
    n = ml(t),
    s = q(new Date()),
    i = n ? n.ps.filter(h => h.date >= s && !h.done) : [],
    l = i.filter(h => !h.sent),
    r = !!n || e._sd === t,
    c = i.length > 0,
    p = c && !l.length,
    d = (h, m, f, b, v, x, M, _) =>
      '<button data-a="' +
      h +
      '"' +
      (m ? ' data-x="' + y(m) + '"' : "") +
      ' class="' +
      (f ? "done" : "") +
      '"><i>' +
      (f ? "✓" : b) +
      "</i><span>" +
      (f ? v : x) +
      "</span><em>" +
      (f ? M : _) +
      " ›</em></button>",
    u = r
      ? c
        ? l.length
          ? ["gcuropen", a("Отправить клиенту")]
          : null
        : ["gsecp", a("Составить программу")]
      : ["gsecs", a("Составить сплит")];
  return (
    "<h3>" +
    a("Программа тренировок") +
    "</h3>" +
    Wo(e) +
    Ga(e, !1) +
    '<div class="mpsteps" style="margin-top:12px">' +
    d(
      "gsecs",
      "",
      r,
      1,
      a("Сплит") + ": " + y(n ? n.tpl.map(h => h.name || a("Тренировка")).join(" / ") : Tc(e)),
      a("Составить сплит"),
      a("Изменить"),
      a("Составить"),
    ) +
    d(
      "gsecp",
      "",
      c,
      2,
      a("Программа составлена") + (n ? " · " + a("до ") + R(z(n.e)) : ""),
      a("Составить программу"),
      a("Изменить"),
      a("Составить"),
    ) +
    d(
      "gcuropen",
      t,
      p,
      3,
      a("Отправлено клиенту"),
      c ? a("Отправить клиенту") + " · " + TrN(l.length) : a("Отправить клиенту"),
      a("Планы"),
      a("Отправить"),
    ) +
    "</div>" +
    (u
      ? '<button class="btn primary wide" data-a="' +
        u[0] +
        '"' +
        (u[0] === "gcuropen" ? ' data-x="' + y(t) + '"' : "") +
        ">" +
        u[1] +
        "</button>"
      : "")
  );
}
function Ga(t, e, n) {
  const s = n ? null : String(t.who || "").trim();
  if (!n && !s) return "";
  const i = ml(s),
    l = s ? o.reps.filter(d => I(Qt(d), s)).sort((d, u) => (d.d < u.d ? 1 : -1))[0] : null;
  let r =
    '<div class="gcur"><div class="gcur-h"><b>📋 ' +
    a(n ? "Ваша текущая программа" : "Текущая программа клиента") +
    '</b><span class="muted">' +
    (i ? TrN(i.tpl.length) + " · " + i.wd.map(d => le[d]).join(" ") : a("программы нет")) +
    "</span></div>";
  if (!i)
    return (
      r +
      '<p class="muted" style="margin:6px 0 0;font-size:13.5px">' +
      a(n ? "Программы пока нет — составьте её ниже." : "У клиента пока нет программы — составьте её ниже.") +
      "</p></div>"
    );
  const c = q(new Date()),
    p = i.ps.filter(d => d.date >= c && !d.done).length;
  return (
    (r +=
      '<p class="muted" style="margin:4px 0 8px;font-size:13px">' +
      E(i.s) +
      " – " +
      E(i.e) +
      " · " +
      i.weeks +
      " " +
      a("нед.") +
      " · " +
      a("пройдено ") +
      i.past +
      " / " +
      i.ps.length +
      (p ? "" : ' · <b style="color:var(--accent)">' + a("программа закончилась") + "</b>") +
      (l ? " · " + a("последний отчёт ") + R(z(l.d)) : "") +
      '</p><div class="stack" style="gap:6px">' +
      i.tpl
        .map(
          d =>
            '<details class="gcurp"><summary><span><b>' +
            y(d.name || a("Тренировка")) +
            "</b> · " +
            le[(z(d.date).getDay() + 6) % 7] +
            "</span><small>" +
            d.items.length +
            " " +
            a("упр.") +
            "</small></summary><ol>" +
            d.items
              .map(u => {
                const h = u.s.filter(m => !m[2]);
                return (
                  "<li>" +
                  y(o.ex[u.x] || "?") +
                  '<span class="muted"> · ' +
                  (h.length || u.s.length) +
                  "×" +
                  (h[0] || u.s[0] || [0, 0])[1] +
                  ((h[0] || [0])[0] > 0 ? " · " + Nt((h[0] || [0])[0]) + " " + Z() : "") +
                  "</span></li>"
                );
              })
              .join("") +
            "</ol></details>",
        )
        .join("") +
      "</div>" +
      (e && t.based && (n ? t.based === "@me" : I(t.based, s))
        ? '<p class="muted" style="margin:8px 2px 0;font-size:12.5px">✍️ ' +
          a("Тренировки ниже уже заполнены по текущей программе — измените, что нужно, и сохраните как новую программу.") +
          "</p>"
        : "") +
      (s
        ? '<div class="btnrow" style="margin-top:10px"><button class="btn" data-a="gcuropen" data-x="' +
          y(s) +
          '">' +
          a("Открыть планы") +
          "</button></div>"
        : "") +
      "</div>"),
    r
  );
}
function bl(t, e) {
  const n = bn[Q] ?? 0;
  if (((!t.split || t.sa) && (e || Se()) && ((t.split = Hc(t)), (t.sa = 1)), !e && !Se()))
    return (
      '<button class="cnote" data-a="gcoachlock" style="width:100%;text-align:left;margin:0;border:0;color:var(--fg)"><span style="flex:1">🔒 ' +
      a("Выбор любого сплита и программы для клиентов — в тарифе «Коуч»") +
      '</span><span class="go" style="color:var(--accent);font-size:20px">›</span></button>'
    );
  const P0 = t.split !== "my" && (!t.split || t.sa) ? LvP(t) : null,
    s = P0 ? [0, ...P0.n, 0, ...P0.d] : t.split && _n(t.split),
    i = ll(t);
  return (
    '<div class="pct" style="gap:10px">' +
    (t.who != null && io(t) ? Wo(t) + (o._gsec ? "" : Ga(t, !1)) : "") +
    (t.who != null && !io(t)
      ? '<span class="glbl" style="margin:0">' +
        a("Имя клиента") +
        '</span><input class="field" id="gwho" maxlength="30" value="' +
        y(t.who) +
        '" placeholder="' +
        a("Имя клиента") +
        '" style="font:500 16px var(--body)">' +
        (je().length
          ? '<div class="addpills">' +
            je()
              .map(l => '<button data-a="gwhopick" data-x="' + y(l) + '">' + Ma + y(l) + "</button>")
              .join("") +
            "</div>"
          : "") +
        Ga(t, !1)
      : "") +
    (t.split === "my"
      ? oh(t, n)
      : '<span class="muted" style="font-size:13px;line-height:1.45">' +
        (s ? '<b style="color:var(--fg)">' + y(s[1 + n]) + "</b>: " + y(s[5 + n]) + "<br>" : "") +
        a("По кругу: ") +
        i.map(l => (l === "_r" ? '<b style="color:var(--muted)">' + a("отдых") + "</b>" : y(Ua[l][0][n]))).join(" → ") +
        (!i.includes("_r") && i.length !== t.days
          ? "<br>" + a("тренировок в неделю: ") + t.days + a(" — сплит продолжается по кругу")
          : "") +
        (t.sa ? "<br>🎯 " + a("Сплит подобран под уровень и число тренировок в неделю.") : "") +
        "</span>") +
    GVS(t) +
    (+t.lvl === 0
      ? ""
      : '<div class="gmysp"><div class="cdchips"><button data-a="gsplit" data-x="' +
        (t.split === "my" ? "" : "my") +
        '" aria-pressed="' +
        (t.split === "my") +
        '">✏️ ' +
        a("Мой сплит") +
        '</button></div><span class="muted">' +
        a(
          t.split === "my"
            ? "Нажмите ещё раз, чтобы вернуть сплит от Million."
            : "Можно оставить сплит от Million или составить свой — упражнения и веса Million подберёт сам.",
        ) +
        "</span></div>") +
    Gcal(t, n) +
    "</div>"
  );
}
function Cc(t) {
  const e = Ec(t),
    n = t.swap || {};
  if (!Object.keys(n).length) return e;
  for (const s of e)
    for (const i of s.items) {
      if (i.cardio) continue;
      const l = n[i.name];
      !l || l === i.name || ((i.orig = i.name), (i.name = l), (i.s = i.s.map(r => [0, r[1], r[2]].concat(r.slice(3)))));
    }
  return e;
}
function Lc(t) {
  const e = Oe(t),
    n = bn[Q] ?? 0,
    s = new Set(),
    i = [],
    l = r => {
      const c = r.toLowerCase();
      !r || s.has(c) || ce(r) || (s.add(c), i.push(r));
    };
  const K = Object.keys(xs),
    hm = o.gen && +o.gen.home;
  return (
    [...K.filter(k => (hm ? HmX.has(k) : !HmX.has(k))), ...K.filter(k => (hm ? !HmX.has(k) : HmX.has(k)))]
      .map(k => xs[k])
      .forEach(r => {
        Oe(r[n]) === e && l(r[n]);
      }),
    o.ex.forEach(r => {
      Oe(r) === e && l(r);
    }),
    i
  );
}
const HmX = new Set("bwsq rlun sgbr srdl nord slc sis ipu dpu dcpu ppu cdip irow irowu chin ytw sup spl dbug".split(" "));
function ExQ(L, t) {
  t = String(t || "")
    .trim()
    .toLowerCase();
  if (!t) return L;
  const q = t.split(/\s+/),
    W = s =>
      String(s)
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean),
    m = L.filter(s => {
      const w = W(s);
      return q.every(x => w.some(y => y.startsWith(x)));
    });
  return [...m.filter(s => s.toLowerCase().startsWith(t)), ...m.filter(s => !s.toLowerCase().startsWith(t))];
}
function Vo() {
  const t = bn[Q] ?? 0,
    e = new Set(),
    n = [],
    K = Object.keys(xs);
  return (
    [...K.filter(k => !HmX.has(k)).map(k => xs[k][t]), ...o.ex, ...K.filter(k => HmX.has(k)).map(k => xs[k][t])].forEach(s => {
      const i = String(s || "").toLowerCase();
      s && !e.has(i) && !ce(s) && (e.add(i), n.push(s));
    }),
    n
  );
}
function Oc(t) {
  const e = o._gsw;
  if (!e) return "";
  t = String(t || "")
    .trim()
    .toLowerCase();
  const n = (o.gen.swap || {})[e] || e,
    s = t ? ExQ(Vo(), t).slice(0, 30) : Lc(e);
  return (
    (o._gswl = s),
    s
      .map(
        (i, l) =>
          '<button class="fres' +
          (i === n ? " on" : "") +
          '" data-a="gswapto" data-x="' +
          l +
          '"><span>' +
          y(i) +
          "</span>" +
          (i === e ? "<small>" + a("в программе") + "</small>" : "") +
          "</button>",
      )
      .join("") || '<p class="muted" style="margin:4px 2px">' + a("Ничего не найдено — впишите своё упражнение ниже.") + "</p>"
  );
}
function OvC(t) {
  try {
    for (const d of Ec(o.gen))
      for (const it of d.items || [])
        if (it && it.name === t && Array.isArray(it.s)) {
          const W = it.s.filter(z => !z[2]);
          if (W.length) return { s: W.length, r: parseInt(String(W[0][1])) || 10, w: +W[0][0] || 0 };
        }
  } catch {}
  return null;
}
let ExKM = null,
  ExKS = null;
function ExK(t) {
  const n = Re(t);
  if (!n) return n;
  if (!ExKM) {
    ((ExKM = new Map()), (ExKS = new Set()));
    try {
      for (const L of ["uk", "en"])
        for (const [k, v] of Object.entries(g[L] || {})) {
          if (typeof v !== "string" || v.length > 60) continue;
          ExKS.add(Re(k));
          const rv = Re(v);
          ExKM.has(rv) || ExKM.set(rv, Re(k));
        }
    } catch {}
  }
  return ExKS.has(n) ? n : ExKM.get(n) || n;
}
let PvS = new Set();
function PvT(x, who) {
  if (!who && o.home === "coach" && o.gen && o.gen.who != null) return "";
  const n = ExK(o.ex[x] || "");
  if (x < 0 || !n) return "";
  const fw = v => at(WR(v)),
    ss = S => {
      const g = [];
      S.forEach(([w, r]) => {
        const k = (+w > 0 ? fw(w) + "×" : "") + r,
          l = g[g.length - 1];
        l && l.k === k ? l.n++ : g.push({ k, n: 1 });
      });
      return g.map(x => x.k + (x.n > 1 ? " ×" + x.n : "")).join(", ");
    };
  let d = "",
    S = null;
  try {
    if (who) {
      const R = o.reps.filter(r => Array.isArray(r.e) && I(Qt(r), who)).sort((u, v) => (u.d < v.d ? 1 : u.d > v.d ? -1 : 0));
      for (const r of R) {
        const e = r.e.find(e => ExK(e[0]) === n);
        if (e) {
          d = r.d;
          S = (e[1] || []).filter(z => +z[1] > 0).map(z => [+z[0] || 0, +z[1] || 0]);
          break;
        }
      }
    } else {
      const i = Ir({}, x),
        l = i && i.w;
      if (l) {
        d = q(l.s);
        S = l.sets.filter(z => z[0] === x && !z[3]).map(z => [+z[1] || 0, +z[2] || 0]);
      }
    }
  } catch {}
  if (!d) return "";
  return (
    '<small class="gmpv">↺ ' +
    a(who ? "Клиент в прошлый раз" : "В прошлый раз") +
    " · " +
    E(d) +
    ": " +
    (S && S.length ? ss(S) : a("Не выполнено")) +
    "</small>"
  );
}
function GWho() {
  return o.home === "coach" && o.gen ? String(o.gen.who || "").trim() : "";
}
