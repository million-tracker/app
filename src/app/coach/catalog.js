const i0 = {
    cmm(t) {
      (Ke(), (o._calc.mm = t), Ue(), Ge());
    },
    cmn(t) {
      (Ke(), (o._calc.mn = +t), Ue(), Ge(), k());
    },
    ceq(t) {
      (Ke(), (o._calc.eq = t === "1"), Ue(), Ge(), k());
    },
    myadd(t) {
      const e = za("").find(n => n.src === t);
      e && Dl({ n: e.n, v: e.v });
    },
    mydel(t) {
      (Ts().splice(+t, 1), Ue());
      const n = w("#myblk");
      (n && (n.innerHTML = Rl()), k());
    },
    mycust() {
      pd(Y((w("#myq") || {}).value, 100));
    },
    mycsave() {
      const t = l => (w(l) || {}).value,
        e = At(t("#mck"), 0, 1e3);
      let n = Y(t("#mcn2"), 100);
      if (!n || !(e > 0)) {
        w("#mcerr2").textContent = a("Впишите название и калории на 100 г.");
        return;
      }
      {
        const l = zo(n);
        l.changed && ((n = Y(l.name, 100)), tt(a("Название исправлено: ") + n));
      }
      const s = [n, 100, e, At(t("#mcp2"), 0, 100), At(t("#mcf"), 0, 100), At(t("#mcc"), 0, 100)];
      {
        const l = pc(n);
        let r = uc(s[2], s[3], s[4], s[5], n);
        !r &&
          l &&
          l.v[0] > 0 &&
          Math.abs(e - l.v[0]) / l.v[0] >= 0.4 &&
          (r =
            a("Обычно «") +
            l.n +
            "» ≈ " +
            et(l.v[0]) +
            " " +
            a("ккал") +
            " " +
            a("на 100 г") +
            ", " +
            a("а у вас") +
            " " +
            et(e) +
            ". " +
            a("Проверьте, что это данные на 100 г, а не на порцию или штуку."));
        const c = n + "|" + s.slice(2).join(",");
        if (r && o._mcok !== c) {
          ((o._mcok = c),
            (w("#mcerr2").innerHTML = "⚠️ " + y(r) + "<br><b>" + a("Если всё верно — нажмите «Добавить» ещё раз.") + "</b>"),
            k("warn"));
          return;
        }
        o._mcok = null;
      }
      (ol(s), Dl({ n, v: s.slice(2) }));
      const i = w("#mycust");
      (i && ((i.hidden = !0), (i.innerHTML = "")), va("my", ""));
    },
    bclbl(t) {
      const e = w("#bclf_" + t);
      e && e.click();
    },
    bclq(t, b) {
      const e = w("#lbh_" + t);
      if (!e) return;
      ((e.hidden = !e.hidden),
        (e.textContent =
          Ed("lblinfo") +
          (t === "f" ? " " + a("КБЖУ подставятся автоматически. Если подобрался не тот вариант, выберите другой ниже.") : "")),
        b && b.setAttribute("aria-expanded", String(!e.hidden)),
        k());
    },
  },
  l0 = {
    csex(t) {
      (Ke(), (o._calc.sex = t), Ue(), !o._calc._who && (o._calc._key || "tb_food") === "tb_food" && PrS({ sex: t }, "calc"), Ge());
    },
    cint(t) {
      (Ke(), (o._calc.int = +t), Ue(), Ge());
    },
    cact(t) {
      (Ke(), (o._calc.act = +t), (o._calc.steps = ""), Ue(), Ge());
    },
    ctr(t) {
      (Ke(), (o._calc.tr = +t), Ue(), Ge());
    },
    cgoal(t) {
      (Ke(), (o._calc.goal = t), Ue(), Ge());
    },
    cex(t) {
      Ke();
      const e = o._calc.ex || [];
      ((o._calc.ex = e.includes(t) ? e.filter(n => n !== t) : [...e, t]), Ue(), Ge());
    },
    cgi(t) {
      Ke();
      const e = o._calc.gi || [];
      ((o._calc.gi = e.includes(t) ? e.filter(n => n !== t) : [...e, t]),
        t !== "const" && !e.includes(t) && (+o._calc.mn || 4) < 5 && (o._calc.mn = 5),
        Ue(),
        Ge());
    },
    /* fat-loss pace: 10 | 15 | 20, 0 = Million picks it (no field). The norm is counted at once when there is enough data; the daily target changes only with «Сохранить» */
    cpace(t) {
      Ke();
      const c = o._calc,
        v = +t;
      if (c._who != null) return;
      (PcL.includes(v) ? (c.pace = v) : delete c.pace, Ue());
      const ok = ks(c.steps) && Ih(c);
      ok || ((c.res = ""), (c.warn = ""));
      Ge();
      ok ? CalR() : k("light");
    },
    mpcalc() {
      (Ke(), CalR(1));
    },
    mpundo() {
      const t = Vt(),
        e = lc(t);
      if (!(!e || !Ne(t))) {
        ((t.t = e.t),
          (t.d = e.d),
          e.cw ? (t.cw = e.cw) : delete t.cw,
          e.c && ((t.name = e.name || ""), e.from ? (t.from = e.from) : delete t.from, delete t.mid),
          mn(t));
        try {
          localStorage.removeItem(no(t));
        } catch {}
        (e.c || (o.eat = []), k("ok"), A());
      }
    },
    mpkeep() {
      const t = Vt();
      try {
        localStorage.removeItem(no(t));
      } catch {}
      (k("light"), A());
    },
    mpgen() {
      const t = Vt();
      if (!Ne(t)) return;
      Ke();
      const e = l => At((w(l) || {}).value, 0, 1e4),
        n = { k: e("#tk"), p: e("#tp"), f: e("#tf"), c: e("#tc") };
      if (!n.k) {
        const l = w("#cres");
        l && ((l.style.display = ""), (l.textContent = a("Сначала укажите калории — или рассчитайте норму выше.")));
        return;
      }
      if (t.d.some(l => l && l.some(r => r.i && r.i.length)) && o.confirm !== "mpgen") {
        (ti(), (o.confirm = "mpgen"), Ge());
        return;
      }
      const i = o._calc && o._calc.mm === "my";
      if (i && MyP().length < 3) {
        const l = w("#cres");
        (l && ((l.style.display = ""), (l.textContent = a("Добавьте хотя бы 3 своих продукта: белок, гарнир и овощи."))),
          tt(a("Добавьте хотя бы 3 своих продукта: белок, гарнир и овощи.")));
        return;
      }
      o.confirm = null;
      try {
        localStorage.setItem(no(t), JSON.stringify({ t: t.t, d: t.d, cw: t.cw }));
      } catch {}
      if (((t.t = n), (t.d = i ? o0(n) : Kh(n, o._calc)), (o._fva = FVd(t.d, i)), i)) {
        const l = $a(t.d.map(ea)),
          r = t.d._add || [];
        tt(
          (r.length ? a("Million добавил: ") + r.join(", ") + a(" — в ваших продуктах их не хватало для нормы БЖУ. ") : "") +
            (o._fva && o._fva.length
              ? a("Добавлены овощи: ") + o._fva.join(", ") + a(" — чтобы в день было не меньше 400 г овощей и фруктов. ")
              : "") +
            a("Меню из ваших продуктов: в среднем ") +
            et(l.k / 7) +
            " " +
            a("ккал") +
            " · " +
            a("Б") +
            " " +
            Math.round(l.p / 7) +
            " · " +
            a("Ж") +
            " " +
            Math.round(l.f / 7) +
            " · " +
            a("У") +
            " " +
            Math.round(l.c / 7) +
            MyV(t.d, n),
          6e3,
        );
      }
      (CwSv(t), mn(t), (o.eat = []), k("ok"), W(), A());
    },
  };
/* «Рассчитать»: counts the norm and fills the target fields (not saved yet); go = scroll to them */
function CalR(go) {
  const t = o._calc;
  CalX();
  t.rk = CalK(t);
  if (!ks(t.steps)) {
    ((t.res = a("Укажите, сколько шагов в день вы проходите в среднем — без этого расход посчитать нельзя.")), Ge());
    const i = w("#csteps");
    i && (i.focus(), i.classList.add("ferr"));
    return;
  }
  const e = Ih(t);
  if (!e) {
    ((t.res = a("Заполните возраст, рост и вес.")), Ge());
    return;
  }
  const T0 = CalT(),
    C0 = o._cf,
    fill = () => ((w("#tk").value = e.k), (w("#tp").value = e.p), (w("#tf").value = e.f), (w("#tc").value = e.c), MshU());
  (ti(), PcU(), go ? fill() : CalS(fill));
  o._cf = { v: CalT(), p: C0 && String(T0) === String(C0.v) ? C0.p : T0 };
  const n = e.E;
  ((t.res =
    a("Базовый обмен ≈ ") +
    et(e.bmr) +
    a(" ккал") +
    `
` +
    (n.st
      ? "👟 " + a(dl[cl(n.st)][0]) + ": " + at(n.st) + " " + a("шагов") + " ≈ +" + et(n.walk) + a(" ккал")
      : "🚶 " + a("бытовая активность ≈ +") + et(n.neat) + a(" ккал")) +
    `
` +
    (n.useWeek
      ? "🏋️ " +
        a("тренировки ≈ +") +
        et(n.train) +
        a(" ккал") +
        a(" в день") +
        " (" +
        a("за последнюю неделю: ") +
        TrN(n.wk.kn) +
        ", " +
        a("сожжено ~") +
        et(n.wk.total) +
        a(" ккал") +
        ", ~" +
        et(n.wk.per) +
        " " +
        a("ккал за тренировку") +
        `)
🔥 ` +
        a("Точный расчёт: все запланированные тренировки недели завершены.")
      : "🏋️ " +
        a("тренировки ≈ +") +
        et(n.train) +
        a(" ккал") +
        a(" в день") +
        (n.tr
          ? " (" +
            n.tr +
            "× " +
            a("в неделю") +
            ", ~" +
            et(n.per) +
            " " +
            a("ккал за тренировку") +
            ", ~" +
            n.min +
            " " +
            a("мин") +
            ", " +
            [a("лёгкая"), a("средняя"), a("высокая")][n.it] +
            ")"
          : "") +
        `
🔥 ` +
        (n.wk.missed
          ? a("Неделя завершена не полностью: пропущено ") + TrN(n.wk.missed) + a(" — расчёт ориентировочный.")
          : n.wk.kn
            ? ""
            : a("За последнюю неделю нет завершённых тренировок — расчёт ориентировочный.")) +
        (n.real ? " " + a("Расход за тренировку взят из завершённых тренировок: ") + n.hs.kn + a(" за 4 недели.") : "")) +
    `
= ` +
    a("Расход ≈ ") +
    et(e.tdee) +
    a(" ккал") +
    `
🎯 ` +
    a("Норма для цели: ") +
    e.k +
    a(" ккал, Б ") +
    e.p +
    a(" г, Ж ") +
    e.f +
    a(" г, У ") +
    e.c +
    a(" г.") +
    `
` +
    (!(t._who == null && t.goal === "loss" && PcNo(e.E.a, e.E.h, e.E.w)) && od(t.goal, e.E.w, e.E.h)
      ? od(t.goal, e.E.w, e.E.h, { pc: PcPr(e), kg: PcK(e) }) +
        `
`
      : "") +
    (PcW(t, e.E)
      ? "⚠️ " +
        PcW(t, e.E) +
        `
`
      : "") +
    PfT(t, e) +
    (e.pf >= 2
      ? {
          recomp:
            `
🔁 ` +
            a(
              "Рекомпозиция: поддержка или −5–10 %, белок 2–2,4 г/кг, жиры 0,9–1,2 г/кг (не ниже 0,8), углеводы — остаток. Прогрессия нагрузок, сон 7–8 ч, контроль по замерам и фото.",
            ),
          dry:
            `
🔥 ` +
            a(
              "Сушка: дефицит 15–20 %, белок 2,2–2,6 г/кг, жиры 0,7–0,9 г/кг (минимум 50–60 г), углеводы — остаток, 60–70 % из них — до и после тренировки. Вес стоит 2 недели — минус 100–150 ккал из углеводов или больше шагов. Рефид раз в 10–14 дней.",
            ),
          loss:
            `
📉 ` +
            a(
              "Похудение: дефицит 15–20 %, белок 1,8–2,2 г/кг, жиры 0,9–1,1 г/кг (женщинам не ниже 1, мужчинам не ниже 0,8), углеводы — остаток, упор на сложные.",
            ).replace("15–20 %", PcPr(e) ? "≈ " + PcPr(e) + " %" : "15–20 %"),
          mass:
            `
📈 ` +
            a(
              "Набор: профицит 10–15 %, белок 1,8–2,2 г/кг, жиры 1–1,3 г/кг, углеводы — остаток, упор на сложные. Вес не растёт 2 недели — плюс 150–200 ккал из углеводов.",
            ),
        }[t.goal] || ""
      : PfG(t, e)) +
    (t.goal !== "mass" && +t.tr > 0
      ? a(" В дни тренировок можно добавить 20–40 г углеводов до и после занятия, в дни отдыха — столько же убрать.")
      : "") +
    a(" Проверьте и нажмите «Сохранить» или «Составить меню».")),
    (t.warn = n.useWeek ? "" : eh(n, t._who)));
  const s = w("#cres");
  s && ((s.style.display = ""), (s.textContent = t.res));
  {
    let i = w("#cwarn");
    (!i && s && (s.insertAdjacentHTML("afterend", '<div id="cwarn"></div>'), (i = w("#cwarn"))), i && (i.innerHTML = t.warn));
  }
  k("ok");
  {
    const r = w("#tgres"),
      p = w(".panel");
    r &&
      p &&
      go &&
      setTimeout(
        () =>
          p.scrollTo({
            top: Math.max(0, p.scrollTop + r.getBoundingClientRect().top - p.getBoundingClientRect().top - 70),
            behavior: "smooth",
          }),
        60,
      );
  }
}
function Msh(k, p, f, c) {
  const N = v => At(v, 0, 1e4) || 0;
  ((k = N(k)), (p = N(p)), (f = N(f)), (c = N(c)));
  const S = p * 4 + f * 9 + c * 4;
  if (!S) return "";
  const P = v => Math.round((v * 100) / S),
    pf = P(f * 9);
  let h =
    a("Доля от калорий: ") +
    a("Б") +
    " " +
    P(p * 4) +
    " % · " +
    "<span" +
    (pf > 35 ? ' class="warn"' : "") +
    ">" +
    a("Ж") +
    " " +
    pf +
    " %</span> · " +
    a("У") +
    " " +
    P(c * 4) +
    " %";
  pf > 35 && (h += '<br><span class="warn">⚠️ ' + a("Жиры выше обычных 20–35 % калорий.") + "</span>");
  k &&
    Math.abs(k - S) > Math.max(30, S * 0.03) &&
    (h += '<br><span class="warn">⚠️ ' + a("По БЖУ выходит ") + Math.round(S) + a(" ккал, а в поле калорий — ") + k + ".</span>");
  return h;
}
function MshU() {
  const x = w("#tsh");
  x && (x.innerHTML = Msh((w("#tk") || {}).value, (w("#tp") || {}).value, (w("#tf") || {}).value, (w("#tc") || {}).value));
}
function ti() {
  o._tgt = { k: (w("#tk") || {}).value, p: (w("#tp") || {}).value, f: (w("#tf") || {}).value, c: (w("#tc") || {}).value };
}
function Ge() {
  const t = Vt();
  if (!t) return;
  CalX();
  ti();
  const e = o._tgt;
  H(so(t), "tgt");
  for (const n of ["k", "p", "f", "c"])
    if (e[n] != null) {
      const s = w("#t" + n);
      s && (s.value = e[n]);
    }
  MshU();
}
const hd = [
    ["fit", "Фитнес"],
    ["bb", "Бодибилдинг"],
    ["pl", "Пауэрлифтинг"],
    ["cf", "Кроссфит"],
    ["wl", "Тяжёлая атлетика"],
    ["func", "Функциональный тренинг"],
    ["cal", "Калистеника"],
    ["str", "Стретчинг"],
    ["yoga", "Йога"],
    ["pil", "Пилатес"],
    ["box", "Бокс и единоборства"],
    ["run", "Бег"],
  ],
  r0 = { on: "Онлайн", off: "Офлайн", both: "Онлайн и офлайн" },
  gd = [
    {
      id: "d1",
      n: "Анна Коваль",
      city: "Київ",
      g: "Sport Life Позняки",
      ad: "вул. Здолбунівська, 7Д",
      f: "both",
      sp: ["fit", "func", "str"],
      exp: 6,
      pr: "від 2 500 грн/міс",
      ab: "Допомагаю схуднути без голодування. План тренувань і харчування, щотижневий звіт, зв’язок у Telegram.",
      u: "",
      ph: "",
      ig: "",
      img: "",
    },
    {
      id: "d2",
      n: "Максим Дорошенко",
      city: "Львів",
      g: "Power Gym",
      ad: "вул. Наукова, 35",
      f: "off",
      sp: ["pl", "bb"],
      exp: 9,
      pr: "від 400 грн/трен.",
      ab: "Пауерліфтинг і силова підготовка. МС з пауерліфтингу. Готую до змагань.",
      u: "",
      ph: "",
      ig: "",
      img: "",
    },
    {
      id: "d3",
      n: "Олена Мельник",
      city: "",
      f: "on",
      sp: ["yoga", "pil", "fit"],
      exp: 4,
      pr: "1 800 грн/міс",
      ab: "Онлайн-тренування для початківців: вдома або в залі. Безпечна техніка, поступове навантаження.",
      u: "",
      ph: "",
      ig: "",
      img: "",
    },
  ],
  na = () => !Ot || !ht,
  Wa = () => (B && B.initDataUnsafe && B.initDataUnsafe.user) || {},
  _s = t => {
    const e = hd.find(n => n[0] === t);
    return e ? a(e[1]) : "";
  };
function md(t, e) {
  const n = (t.n || "?")
      .split(/\s+/)
      .map(s => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
    u = !t.img && ga(t.u || "").toLowerCase();
  u && u.length >= 4 && !AVX.has(u) && (AVX.add(u), (Gr = 0), setTimeout(eu, 300));
  return (
    '<span class="cdava" style="width:' +
    e +
    "px;height:" +
    e +
    "px;font-size:" +
    Math.round(e * 0.36) +
    'px">' +
    (t.img ? '<img src="' + y(t.img) + '" alt="" onerror="this.remove()">' : u ? hs(u) : "") +
    y(n) +
    "</span>"
  );
}
function fd(t) {
  const e = a(r0[t.f] || "Онлайн");
  return t.f === "on"
    ? e
    : [e, t.city, t.g]
        .filter(Boolean)
        .map((n, s) => (s ? y(n) : n))
        .join(" · ");
}
function c0(t) {
  const e = mt();
  return t.slice().sort((n, s) => (Js(n.id + e) < Js(s.id + e) ? -1 : 1));
}
function d0() {
  const t = o.cd,
    e = i =>
      String(i || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[іїи]/g, "и")
        .replace(/є/g, "е")
        .replace(/[’'ʼ]/g, ""),
    n = i =>
      e(i)
        .split(/[\s\/,;|.]+/)
        .filter(l => l.length > 1),
    s = (i, l) => {
      const r = e(i);
      return n(l).every(c => r.includes(c));
    };
  return c0(t.list || []).filter(
    i =>
      !(
        (t.fmt && (t.fmt === "on" ? i.f === "off" : i.f === "on")) ||
        (t.fmt === "off" && !(s(i.city, t.fc) && s([i.g, i.city].join(" "), t.fg) && s([i.ad, i.g].join(" "), t.fa)))
      ),
  );
}
function p0(t) {
  return (
    '<button class="cdcard' +
    ((na() ? (CSDEMO[t.id] || []).length : +t.cs || 0) ? " cdhas" : "") +
    '" data-a="cdopen" data-x="' +
    y(t.id) +
    '">' +
    md(t, 52) +
    '<span class="cdbody"><b>' +
    y(t.n) +
    '</b><span class="cdmeta">' +
    fd(t) +
    (t.exp ? " · " + a("стаж") + " " + t.exp + " " + a(t.exp < 5 ? "г." : "л.") : "") +
    '</span><span class="cdtags">' +
    t.sp
      .filter(_s)
      .map(e => "<i>" + _s(e) + "</i>")
      .join("") +
    "</span>" +
    (t.pr ? '<span class="cdpr">' + y(t.pr) + "</span>" : "") +
    (() => {
      const n = na() ? (CSDEMO[t.id] || []).length : +t.cs || 0;
      return n
        ? '<span class="cdcs"><span class="cdcsi">' +
            CsIc +
            '</span><span class="cdcst"><b>' +
            at(n) +
            " " +
            CsNw(n) +
            "</b><small>" +
            a("Результаты до и после") +
            '</small></span><span class="cdcsa">›</span></span>'
        : "";
    })() +
    "</span></button>"
  );
}
function bd() {
  const t = o.cd;
  if (t.loading) return '<p class="muted" style="text-align:center;margin:24px 0">' + a("Загружаем тренеров…") + "</p>";
  if (t.err)
    return (
      '<p class="muted" style="text-align:center;margin:20px 0 10px">' +
      a("Нет связи с сервером.") +
      '</p><button class="btn wide" data-a="cdload">' +
      a("Повторить") +
      "</button>"
    );
  const e = d0();
  return (t.list || []).length
    ? e.length
      ? '<div class="stack" style="gap:10px">' + e.map(p0).join("") + "</div>"
      : '<p class="muted" style="text-align:center;margin:24px 0">' + a("Никого не нашли. Измените фильтры.") + "</p>"
    : '<p class="muted" style="text-align:center;margin:24px 0">' + a("Пока в каталоге нет тренеров. Загляните позже.") + "</p>";
}
function Cs() {
  const t = o.cd,
    e = de("coach") && !K.demo;
  return (
    "<h3>" +
    a("Найти тренера") +
    "</h3>" +
    (na()
      ? '<p class="pct-msg" style="margin:0 0 12px">' + a("Это примеры анкет. Настоящие тренеры появятся в приложении в Telegram.") + "</p>"
      : "") +
    '<div class="seg" style="grid-template-columns:repeat(2,1fr);margin:12px 0 10px">' +
    [
      ["on", a("Онлайн")],
      ["off", a("Офлайн")],
    ]
      .map(([n, s]) => '<button data-a="cdfmt" data-x="' + n + '" aria-pressed="' + (t.fmt === n) + '"><b>' + s + "</b></button>")
      .join("") +
    "</div>" +
    (t.fmt === "off"
      ? '<div class="cdoff">' +
        [
          ["cdfc", a("Город"), a("Например: Киев"), t.fc],
          ["cdfg", a("Зал"), a("Название зала"), t.fg],
          ["cdfa", a("Адрес зала"), a("Улица, дом"), t.fa],
        ]
          .map(
            ([n, s, i, l]) =>
              "<label><span>" +
              s +
              '</span><input id="' +
              n +
              '" type="search" autocomplete="off" placeholder="' +
              i +
              '" value="' +
              y(l || "") +
              '"></label>',
          )
          .join("") +
        "</div>"
      : "") +
    '<div id="cdlist">' +
    bd() +
    '</div><p class="note">' +
    a("Million не проверяет квалификацию тренеров и не отвечает за их услуги. Договаривайтесь об условиях напрямую с тренером.") +
    '</p><button class="cdcoach" data-a="cdedit"><b>' +
    a(e && t.me && t.me.p ? "Моя анкета в каталоге" : "Вы тренер? Разместите анкету") +
    "</b><span>" +
    a(e && t.me && t.me.p ? "Изменить, посмотреть статистику" : "Клиенты найдут вас и напишут в Telegram") +
    " →</span></button>"
  );
}
function u0(t) {
  const P = o.cd.pv === t.id,
    e = !P && o.cd.me && o.cd.me.p && o.cd.me.p.id === t.id;
  let n =
    (P
      ? '<button class="link" data-a="cdpvx" style="margin:-4px 0 8px">← ' +
        a(o.cd.pvf ? "Моя анкета" : "Назад") +
        '</button><div class="pct cdpvb" style="flex-direction:row;align-items:center;gap:8px;margin:0 0 12px;padding:10px 12px;border-color:var(--accent);color:var(--accent);font-size:14px;font-weight:600">' +
        CoEye +
        "<span>" +
        LT(CoT.pv) +
        "</span></div>"
      : '<button class="link" data-a="cdback" style="margin:-4px 0 8px">← ' +
        a("Все тренеры") +
        "</button>" +
        (e
          ? '<button class="btn wide cdpvo" data-a="cdprev" data-x="' +
            y(t.id) +
            '" style="margin:0 0 12px;border-color:var(--accent);color:var(--accent);display:flex;align-items:center;justify-content:center;gap:8px">' +
            CoEye +
            "<span>" +
            LT(CoT.pb) +
            "</span></button>"
          : "")) +
    '<div style="display:flex;gap:14px;align-items:center">' +
    md(t, 76) +
    '<div style="min-width:0"><h3 style="margin:0">' +
    y(t.n) +
    '</h3><div class="muted" style="margin-top:4px;font-size:14px">' +
    fd(t) +
    "</div>" +
    (t.exp ? '<div class="muted" style="font-size:14px">' + a("Стаж") + ": " + t.exp + " " + a(t.exp < 5 ? "г." : "л.") + "</div>" : "") +
    '</div></div><div class="cdtags" style="margin:14px 0 4px">' +
    t.sp
      .filter(_s)
      .map(i => "<i>" + _s(i) + "</i>")
      .join("") +
    "</div>" +
    (t.f !== "on" && (t.g || t.ad)
      ? '<div class="pct" style="margin-top:12px;gap:4px"><span class="muted" style="font-size:13px">' +
        a("Где тренирует") +
        "</span><b>" +
        y([t.g, t.city].filter(Boolean).join(", ")) +
        "</b>" +
        (t.ad ? "<span>" + y(t.ad) + "</span>" : "") +
        '<button class="link" style="align-self:flex-start;margin-top:4px" data-a="cdmap" data-x="' +
        y(t.id) +
        '">' +
        a("Открыть на карте") +
        " →</button></div>"
      : "") +
    (t.pr
      ? '<div class="pct" style="margin-top:12px;flex-direction:row;justify-content:space-between;align-items:center"><span class="muted">' +
        a("Стоимость") +
        "</span><b>" +
        y(t.pr) +
        "</b></div>"
      : "") +
    (t.ab ? '<p style="white-space:pre-wrap;line-height:1.5;margin:14px 2px 0">' + y(t.ab) + "</p>" : "") +
    CsBox(t) +
    '<div class="stack" style="gap:8px;margin-top:18px">';
  ((n += CoSB(t, e)),
    e &&
      t.u &&
      (n += '<button class="btn primary wide" data-a="cdwrite" data-x="' + y(t.id) + '">' + a("Написать в Telegram") + "</button>"));
  const s = ei(t);
  return (
    (t.ig || s.length) &&
      (n +=
        '<div class="socg">' +
        (t.ig
          ? '<button class="socb" data-a="cdig" data-x="' +
            y(t.id) +
            '"><span>📸</span><b>Instagram</b><small>@' +
            y(t.ig) +
            "</small><i>↗</i></button>"
          : "") +
        s
          .map((i, l) => {
            const r = g0(i);
            return (
              '<button class="socb" data-a="cdlink" data-x="' +
              y(t.id) +
              "|" +
              l +
              '"><span>' +
              r.ic +
              "</span><b>" +
              y(r.n) +
              "</b>" +
              (r.h ? "<small>" + y(r.h) + "</small>" : "") +
              "<i>↗</i></button>"
            );
          })
          .join("") +
        "</div>"),
    t.ph &&
      (n +=
        '<div class="pct" style="flex-direction:row;justify-content:space-between;align-items:center"><span><span class="muted" style="font-size:13px">' +
        a("Телефон") +
        "</span><br><b>" +
        y(t.ph) +
        '</b></span><button class="btn" style="padding:9px 14px;font-size:14px" data-a="cdcopy" data-x="' +
        y(t.id) +
        '">' +
        a("Копировать") +
        "</button></div>"),
    e &&
      na() &&
      !t.u &&
      !t.ig &&
      !t.ph &&
      !ei(t).length &&
      (n += '<button class="btn primary wide" data-a="cdwrite" data-x="' + y(t.id) + '">' + a("Написать в Telegram") + "</button>"),
    (n +=
      '<button class="btn wide" data-a="' +
      (P ? "cdpvshare" : "cdshare") +
      '" data-x="' +
      y(t.id) +
      '">' +
      a(e ? "Поделиться своей анкетой" : "Поделиться анкетой") +
      "</button>"),
    (n += "</div>"),
    n
  );
}
function ei(t) {
  return [...new Set([t.ln, ...(Array.isArray(t.ls) ? t.ls : [])].filter(Boolean))].slice(0, 6);
}
const h0 = [
  [/tiktok\.com$/, "TikTok", "🎵"],
  [/instagram\.com$/, "Instagram", "📸"],
  [/facebook\.com$|fb\.com$|fb\.me$/, "Facebook", "📘"],
  [/youtube\.com$|youtu\.be$/, "YouTube", "▶️"],
  [/(^|\.)t\.me$|telegram\.me$/, "Telegram", "✈️"],
  [/threads\.net$/, "Threads", "🧵"],
  [/(^|\.)x\.com$|twitter\.com$/, "X", "𝕏"],
  [/linkedin\.com$/, "LinkedIn", "💼"],
];
function g0(t) {
  try {
    const e = new URL(t).hostname.replace(/^www\.|^m\./, ""),
      n = h0.find(l => l[0].test(e)),
      s = decodeURIComponent(new URL(t).pathname).replace(/\/$/, ""),
      i = s.split("/").filter(Boolean).pop() || "";
    return n
      ? { n: n[1], ic: n[2], h: i ? (i[0] === "@" || n[1] === "Facebook" || n[1] === "LinkedIn" ? i : "@" + i) : "" }
      : { n: e, ic: "🌐", h: "" };
  } catch {
    return { n: t, ic: "🔗", h: "" };
  }
}
function Nl(t) {
  let e = String(t || "").trim();
  if (!e) return "";
  (/^@[A-Za-z0-9_]{4,}$/.test(e) && (e = "t.me/" + e.slice(1)), /^https?:\/\//i.test(e) || (e = "https://" + e));
  try {
    const n = new URL(e);
    return !/^https?:$/.test(n.protocol) || !/\./.test(n.hostname) ? "" : n.href.slice(0, 200);
  } catch {
    return "";
  }
}
function m0() {
  const t = o.cd;
  if (!t.edit) {
    const e = (t.me && t.me.p) || {};
    t.edit = {
      n: e.n || [Wa().first_name, Wa().last_name].filter(Boolean).join(" "),
      city: e.city || "",
      g: e.g || "",
      ad: e.ad || "",
      f: e.f || "on",
      sp: (e.sp || []).filter(_s),
      exp: e.exp ? String(e.exp) : "",
      pr: e.pr || "",
      ab: e.ab || "",
      ph: e.ph || "",
      ig: e.ig || "",
      ln: ei(e).join(`
`),
    };
  }
  return t.edit;
}
function Ls() {
  const t = o.cd.edit;
  if (!t) return;
  const e = n => {
    const s = w(n);
    return s ? s.value : null;
  };
  for (const [n, s] of [
    ["n", "#cen"],
    ["city", "#cecity"],
    ["g", "#cegym"],
    ["ad", "#cead"],
    ["exp", "#ceexp"],
    ["pr", "#cepr"],
    ["ab", "#ceab"],
    ["ph", "#ceph"],
    ["ig", "#ceig"],
    ["ln", "#celn"],
  ]) {
    const i = e(s);
    i != null && (t[n] = i);
  }
}
function Ln() {
  const t = o.cd,
    e = m0(),
    n = t.me || {},
    s = n.p,
    i = n.u != null ? n.u : Wa().username || "",
    l = (c, p, d, u, h) =>
      '<label><span class="flabel">' +
      p +
      '</span><input class="field" id="' +
      c +
      '" value="' +
      y(d || "") +
      '" placeholder="' +
      y(u || "") +
      '" style="font-size:16px" ' +
      (h || "") +
      "></label>";
  let r =
    '<button class="link" data-a="cdlist" style="margin:-4px 0 8px">← ' +
    a("Каталог тренеров") +
    "</button><h3>" +
    a(s ? "Моя анкета" : "Анкета тренера") +
    '</h3><p class="muted" style="margin:6px 0 14px">' +
    a(
      "Анкета видна всем пользователям Million в разделе «Найти тренера», пока активен тариф «Коуч». Клиенты пишут вам напрямую в Telegram.",
    ) +
    "</p>";
  return n.blocked
    ? r + '<p class="err">' + a("Анкета скрыта администратором. Напишите в поддержку: /paysupport в чате Million.") + "</p>"
    : (s && s.pid && (r += CoLnk(s.pid)),
      s &&
        n.hits &&
        (r +=
          '<div class="tiles two" style="margin-bottom:14px"><div class="tile"><span class="num">' +
          (n.hits.v || 0) +
          "</span><small>" +
          a("открыли анкету") +
          '</small></div><div class="tile"><span class="num">' +
          (n.hits.c || 0) +
          "</span><small>" +
          LT(CoT.hc) +
          "</small></div></div>"),
      (r +=
        '<div class="stack" style="gap:12px">' +
        l("cen", a("Имя"), e.n, a("Как к вам обращаться"), 'maxlength="40"') +
        '<div><b class="glbl">' +
        a("Формат") +
        '</b><div class="seg">' +
        [
          ["on", "Онлайн"],
          ["off", "Офлайн"],
          ["both", "Онлайн и офлайн"],
        ]
          .map(([c, p]) => '<button data-a="cefmt" data-x="' + c + '" aria-pressed="' + (e.f === c) + '"><b>' + a(p) + "</b></button>")
          .join("") +
        "</div></div>" +
        (e.f !== "on"
          ? l("cecity", a("Город"), e.city, a("Например: Киев"), 'maxlength="40"') +
            l("cegym", a("Зал"), e.g, a("Например: Sport Life Позняки"), 'maxlength="50"') +
            l("cead", a("Адрес зала"), e.ad, a("Улица, дом"), 'maxlength="80"')
          : "") +
        '<div><b class="glbl">' +
        a("Вид спорта — до 4") +
        '</b><div class="cdchips">' +
        hd
          .map(([c, p]) => '<button data-a="cesp" data-x="' + c + '" aria-pressed="' + e.sp.includes(c) + '">' + a(p) + "</button>")
          .join("") +
        '</div></div><div class="fform" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)">' +
        l("ceexp", a("Стаж, лет"), e.exp, "5", 'inputmode="numeric" maxlength="2"') +
        l("cepr", a("Стоимость"), e.pr, a("от 2000 грн/мес"), 'maxlength="40"') +
        '</div><label><span class="flabel">' +
        a("О себе") +
        '</span><textarea class="field" id="ceab" maxlength="600" rows="5" style="font:500 15px/1.45 var(--body);resize:vertical" placeholder="' +
        a("Опыт, сертификаты, с кем работаете, что получит клиент") +
        '">' +
        y(e.ab) +
        '</textarea></label><div><b class="glbl">' +
        a("Контакты") +
        '</b><div class="pct" style="gap:6px"><span>Telegram: <b>' +
        (i ? "@" + y(i) : a("нет имени пользователя")) +
        '</b></span><span class="muted" style="font-size:13px">' +
        (i
          ? LT(CoT.wn)
          : a("Задайте имя пользователя в Telegram: Настройки → Имя пользователя, — или укажите телефон или Instagram ниже.")) +
        '</span></div></div><div class="fform" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
        l("ceph", a("Телефон (по желанию)"), e.ph, "+380…", 'inputmode="tel" maxlength="24"') +
        l("ceig", a("Instagram (по желанию)"), e.ig, "username", 'maxlength="40" autocapitalize="off"') +
        '</div><label style="grid-column:1/-1"><span class="flabel">' +
        a("Соцсети и ссылки (каждая с новой строки)") +
        `</span><textarea class="field" id="celn" rows="4" style="font-size:15px;line-height:1.4" maxlength="1200" autocapitalize="off" autocomplete="off" placeholder="tiktok.com/@username
facebook.com/username
youtube.com/@channel
t.me/channel">` +
        y(e.ln || "") +
        '</textarea><span class="note" style="margin:4px 0 0">' +
        a("TikTok, Facebook, YouTube, Telegram-канал, сайт — до 6 ссылок.") +
        '</span></label></div><div class="err" id="ceerr"' +
        (t.eok && !t.eerr ? ' style="color:var(--good)"' : "") +
        ">" +
        (t.eerr || t.eok || "") +
        '</div><button class="btn primary wide" style="margin-top:6px" data-a="cesave">' +
        a(t.saving ? "Сохраняем…" : s ? "Сохранить изменения" : "Опубликовать анкету") +
        "</button>" +
        (s ? (t.csm || t._csml || ((t._csml = 1), setTimeout(CsMineLoad, 0)), CsMine()) : "")),
      s &&
        (r +=
          '<button class="btn wide" style="margin-top:8px" data-a="cdprev" data-x="' +
          y(s.id) +
          '">' +
          a("Как анкету видят клиенты") +
          '</button><button class="btn danger wide" style="margin-top:8px" data-a="cedel">' +
          a(o.confirm === "cedel" ? "Нажмите ещё раз, чтобы снять анкету" : "Снять анкету с публикации") +
          "</button>"),
      r);
}
async function Il() {
  const t = o.cd;
  if (na()) {
    ((t.list = gd), (t.loading = !1));
    return;
  }
  ((t.loading = !0), (t.err = !1));
  try {
    const [e, n] = await Promise.all([_t("/api/coach/list"), de("coach") ? _t("/api/coach/me").catch(() => null) : null]);
    ((t.list = e.list || []), n && (t.me = n));
  } catch {
    t.err = !0;
  }
  t.loading = !1;
}
function xa() {
  Jt === "cd" && H(Cs(), "cd");
}
const ka = t => (o.cd.list || []).find(e => e.id === t) || (o.cd.me && o.cd.me.p && o.cd.me.p.id === t ? o.cd.me.p : null),
  ho = (t, e) => {
    if (na()) return;
    const n = "tb_hit_" + e + t,
      s = mt();
    try {
      if (localStorage.getItem(n) === s) return;
      localStorage.setItem(n, s);
    } catch {}
    _t("/api/coach/hit", { id: t, k: e }).catch(() => {});
  },
  f0 = {
    async coaches() {
      ((o.cd = o.cd || {}),
        (o.confirm = null),
        H(Cs(), "cd"),
        (!o.cd.list || o.cd.err) && ((o.cd.loading = !o.cd.list), xa(), await Il(), xa()));
    },
    async cdload() {
      ((o.cd.err = !1), (o.cd.loading = !0), xa(), await Il(), xa());
    },
    cdfmt(t) {
      ((o.cd.fmt = o.cd.fmt === t ? "" : t), xa());
    },
    cdspec(t) {
      ((o.cd.spec = o.cd.spec === t ? "" : t), xa());
    },
    cdprev(t) {
      const e = ka(t);
      e &&
        ((o.cd.pvf = Jt === "cdedit"),
        o.cd.pvf && Ls(),
        k("light"),
        (o.cd.pv = t),
        (o.cd._cspid = t),
        H(u0(e), "cdpv"),
        +e.cs && CsLoad(t));
    },
    cdpvx() {
      ((o.cd.pv = null), bg());
    },
    cdpvsign() {
      (k("light"), tt(LT(CoT.ph)));
    },
    cdpvshare() {
      (k("light"), tt(LT(CoT.ps)));
    },
    cdopen(t) {
      const e = ka(t);
      e &&
        (Jt === "cdedit" && Ls(),
        (o.cd.pv = null),
        (o.cd._cspid = t),
        H(u0(e), "cdp"),
        +e.cs && CsLoad(t),
        (o.cd.me && o.cd.me.p && o.cd.me.p.id === t) || ho(t, "v"));
    },
    cdback() {
      if (o.cd.edit && o.cd.me && o.cd.me.p && o.cd.fromEdit) {
        ((o.cd.fromEdit = !1), H(Ln(), "cdedit"));
        return;
      }
      H(Cs(), "cd");
    },
    cdlist() {
      (Ls(), (o.cd.fromEdit = !1), H(Cs(), "cd"));
    },
    cdwrite(t) {
      const e = ka(t);
      if (!e) return;
      if ((k("light"), na() || !e.u)) {
        H(
          "<h3>" +
            a("Это пример анкеты") +
            '</h3><p class="muted">' +
            a("В Telegram кнопка откроет чат с тренером, а сообщение уже будет набрано.") +
            '</p><button class="btn wide" data-a="cdback">' +
            a("Понятно") +
            "</button>",
          "cdx",
        );
        return;
      }
      ho(t, "c");
      const n = a("Здравствуйте! Нашёл(ла) вас в Million. Хочу тренироваться с вами.");
      B.openTelegramLink("https://t.me/" + encodeURIComponent(e.u) + "?text=" + encodeURIComponent(n));
    },
    cdig(t) {
      const e = ka(t);
      if (!e || !e.ig) return;
      ho(t, "c");
      const n = "https://instagram.com/" + encodeURIComponent(e.ig);
      ht && B.openLink ? B.openLink(n) : window.open(n);
    },
    cdmap(t) {
      const e = ka(t);
      if (!e) return;
      const n = [e.g, e.ad, e.city].filter(Boolean).join(", "),
        s = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(n);
      ht && B.openLink ? B.openLink(s) : window.open(s);
    },
    cdlink(t) {
      const e = String(t).lastIndexOf("|"),
        n = e < 0 ? t : t.slice(0, e),
        s = ka(n);
      if (!s) return;
      const i = ei(s)[e < 0 ? 0 : +t.slice(e + 1)];
      i &&
        (ho(n, "c"),
        ht && /^https:\/\/t\.me\//i.test(i) && B.openTelegramLink
          ? B.openTelegramLink(i)
          : ht && B.openLink
            ? B.openLink(i)
            : window.open(i));
    },
    cdcopy(t, e) {
      const n = ka(t);
      n && (ho(t, "c"), ms(n.ph, null, e));
    },
    cdcplnk(t, e) {
      /^[A-Za-z0-9]{1,20}$/.test(t) && (k("light"), ms(CoLk(t), null, e));
    },
    async cdsign(t) {
      const e = ka(t);
      if (!e) return;
      const S = (o.cd.sg = o.cd.sg || {});
      if (S[t]) return;
      k("light");
      const R = () => {
        Jt === "cdp" && o.cd._cspid === t && H(u0(e), "cdp");
      };
      if (na()) {
        ((S[t] = "ok"), R(), k("ok"));
        return;
      }
      ((S[t] = "…"), R());
      try {
        (await _t("/api/coach/sign", { id: t }), (S[t] = "ok"), k("ok"), tt(LT(CoT.ok)), ho(t, "c"));
      } catch (n) {
        const s = String((n && n.message) || "");
        if ((delete S[t], / 429$/.test(s))) S[t] = "ag";
        else if (/ 40[34]$/.test(s) && e.u) {
          (R(), G.cdwrite(t));
          return;
        } else tt(LT(CoT.er));
      }
      R();
    },
    cdshare(t) {
      const e = ka(t);
      if (!e) return;
      const n = Ye("c" + (na() ? "" : e.id));
      if (!ht) {
        ms(n, null, null);
        return;
      }
      $e(n, a("Тренер в Million: ") + e.n + (e.sp.length ? " — " + e.sp.map(_s).join(", ") : ""));
    },
    async cdedit() {
      if (((o.cd = o.cd || {}), !de("coach"))) return $t("coach", a("Анкета в каталоге тренеров входит в тариф «Коуч»."), () => {});
      if (K.trial && !K.owner && !K.demo && !(o.cd.me && o.cd.me.p)) {
        H(
          '<button class="link" data-a="cdlist" style="margin:-4px 0 8px">← ' +
            a("Каталог тренеров") +
            "</button><h3>" +
            a("Только для подписчиков «Коуч»") +
            '</h3><p class="muted" style="margin:8px 0 16px;line-height:1.5">' +
            a(
              "Анкета в каталоге тренеров доступна только с оплаченной подпиской «Коуч». В бесплатный пробный период разместить её нельзя.",
            ) +
            '</p><ul class="ttips" style="margin:0 0 16px"><li>' +
            a("Клиенты находят вас по формату, городу и залу") +
            "</li><li>" +
            a("Пишут вам напрямую в Telegram") +
            "</li><li>" +
            LT(CoT.wp) +
            '</li></ul><button class="btn primary wide" data-a="tiers">' +
            a("Оформить подписку «Коуч»") +
            "</button>",
          "cdpay",
        );
        return;
      }
      if (((o.cd.eerr = ""), (o.confirm = null), (o.cd.fromEdit = !0), !o.cd.me && !na())) {
        H('<p class="muted" style="text-align:center;margin:30px 0">' + a("Загружаем…") + "</p>", "cdedit");
        try {
          o.cd.me = await _t("/api/coach/me");
        } catch {
          ((o.cd.me = null), (o.cd.eerr = a("Нет связи с сервером.")));
        }
      }
      (o.cd.me || (o.cd.me = { p: null, hits: { v: 0, c: 0 } }), (o.cd.edit = null), H(Ln(), "cdedit"));
    },
    cefmt(t) {
      (Ls(), (o.cd.edit.f = t), H(Ln(), "cdedit"));
    },
    cesp(t) {
      Ls();
      const e = o.cd.edit;
      (e.sp.includes(t)
        ? (e.sp = e.sp.filter(n => n !== t))
        : e.sp.length < 4
          ? e.sp.push(t)
          : (o.cd.eerr = a("Можно выбрать до 4 видов спорта.")),
        H(Ln(), "cdedit"),
        (o.cd.eerr = ""));
    },
    async cesave() {
      if (o.cd.saving) return;
      Ls();
      const t = o.cd.edit,
        e = o.cd,
        n = e.me || {},
        s = n.u != null ? n.u : Wa().username || "",
        i = Y(t.n, 40)
          ? t.sp.length
            ? !s && !Y(t.ph, 24) && !Y(t.ig, 40) && !Nl(t.ln)
              ? a("Нужен способ связи: имя пользователя в Telegram, телефон, Instagram или ссылка.")
              : ""
            : a("Выберите хотя бы один вид спорта.")
          : a("Укажите имя.");
      if (
        String(t.ln || "")
          .split(/\n+/)
          .map(p => p.trim())
          .filter(Boolean)
          .some(p => !Nl(p))
      ) {
        ((e.eerr = a("Ссылка выглядит неправильно. Пример: https://example.com")), H(Ln(), "cdedit"), (e.eerr = ""));
        return;
      }
      if (i) {
        ((e.eerr = i), H(Ln(), "cdedit"), (e.eerr = ""));
        return;
      }
      const r = {
        n: Y(t.n, 40),
        city: t.f === "on" ? "" : Y(t.city, 40),
        g: t.f === "on" ? "" : Y(t.g, 50),
        ad: t.f === "on" ? "" : Y(t.ad, 80),
        f: t.f,
        sp: t.sp,
        exp: t.exp,
        pr: Y(t.pr, 40),
        ab: String(t.ab || "")
          .trim()
          .slice(0, 600),
        ph: Y(t.ph, 24),
        ig: Y(t.ig, 40),
        ...(() => {
          const p = [
            ...new Set(
              String(t.ln || "")
                .split(/\n+/)
                .map(Nl)
                .filter(Boolean),
            ),
          ].slice(0, 6);
          return { ln: p[0] || "", ls: p };
        })(),
      };
      if (na()) {
        const p = Object.assign({ id: "me", u: "", img: "" }, r, { exp: parseInt(r.exp, 10) || 0 }),
          d = !!(e.me && e.me.p);
        ((e.me = { p, hits: { v: 0, c: 0 } }),
          (e.list = [p, ...(e.list || gd).filter(u => u.id !== "me")]),
          k("ok"),
          (e.eok = a(d ? "Изменения сохранены." : "Анкета опубликована. Клиенты уже видят её в каталоге.")),
          H(Ln(), "cdedit"),
          (e.eok = ""));
        return;
      }
      const c = !!(e.me && e.me.p);
      ((e.saving = !0), H(Ln(), "cdedit"));
      try {
        const p = await _t("/api/coach/put", { p: r });
        ((e.me = Object.assign(e.me || {}, { p: p.p })),
          (e.list = [p.p, ...(e.list || []).filter(d => d.id !== p.p.id)]),
          k("ok"),
          (e.eerr = ""),
          (e.eok = a(c ? "Изменения сохранены." : "Анкета опубликована. Клиенты уже видят её в каталоге.")));
      } catch (p) {
        e.eerr = String(p.message).includes("403")
          ? a("Анкета доступна только с оплаченной подпиской «Коуч».")
          : a("Не удалось сохранить. Проверьте интернет и попробуйте ещё раз.");
      }
      ((e.saving = !1), H(Ln(), "cdedit"), (e.eerr = ""), (e.eok = ""));
    },
    async cedel() {
      if (o.confirm !== "cedel") {
        (Ls(), (o.confirm = "cedel"), H(Ln(), "cdedit"));
        return;
      }
      o.confirm = null;
      const t = o.cd,
        e = t.me && t.me.p && t.me.p.id;
      if (!na())
        try {
          await _t("/api/coach/del");
        } catch {
          ((t.eerr = a("Не удалось снять анкету. Попробуйте ещё раз.")), H(Ln(), "cdedit"), (t.eerr = ""));
          return;
        }
      ((t.me.p = null), (t.list = (t.list || []).filter(n => n.id !== e)), (t.edit = null), k("ok"), H(Cs(), "cd"));
    },
  };
async function b0(t) {
  o.cd = o.cd || {};
  const e = t.slice(1);
  (H(Cs(), "cd"), (o.cd.loading = !0), xa(), await Il(), xa(), e && ka(e) && G.cdopen(e));
}
