function HdS(k, on) {
  if (!k) return;
  try {
    let d = JSON.parse(localStorage.getItem("tb_hdis") || "[]");
    d = d.filter(x => x !== k);
    on && d.push(k);
    localStorage.setItem("tb_hdis", JSON.stringify(d));
  } catch {}
}
function Fd(t) {
  qn = t;
  document.documentElement.classList.toggle("hoff", !t);
  try {
    localStorage.setItem("tb_hints", t ? "1" : "0");
  } catch {}
  (k("light"),
    tt(a(t ? "Подсказки включены" : "Подсказки выключены")),
    document.querySelectorAll(".hq").forEach(s => s.classList.toggle("hqon", t)));
  const e = document.querySelector('[data-a="uhtog"]');
  e && (e.outerHTML = Cd());
  const n = w("#helpbox .uhtgl");
  (n && (n.textContent = Od()), _d());
}
const W0 = {
  uhtog() {
    Fd(!qn);
  },
  help(t) {
    if (!t) return;
    if (t !== "x" && t !== "x2" && t) {
      if (!(qn && t === "t:food" && !w("#helpbox")) && (Fd(!qn), !qn)) {
        const l = w("#helpbox");
        l && l.remove();
        const l2 = w("#helpbox2");
        l2 && l2.remove();
        o._ah = null;
        o._ahc = 0;
        return;
      }
      if (!t.split(":")[1]) return;
    }
    {
      const l = !w("#sheet").hidden && w("#sheetBody #helpbox");
      if (t === "x2") {
        o._ahc = 0;
        const r = w("#helpbox2");
        r && r.remove();
        return;
      }
      if (t === "x") {
        if (l) {
          o._ahs = null;
          HdS(String(l.dataset.k || "").slice(2), 1);
          l.remove();
          return;
        }
        o._ah = null;
      } else String(t).startsWith("s:") ? (o._ahs = null) : (o._ah = null);
    }
    const e = w("#helpbox");
    if ((e && (e.remove(), t === "x" || e.dataset.k === t)) || t === "x") return;
    const [n, s] = t.split(":"),
      i = pi(s);
    i &&
      (k("light"),
      n === "s"
        ? (HdS(s, 0), w("#sheetBody").insertAdjacentHTML("afterbegin", i), (w("#helpbox").dataset.k = t), (w(".panel").scrollTop = 0))
        : (HbI(w("#view"), i), (w("#helpbox").dataset.k = t), window.scrollTo({ top: 0, behavior: "smooth" })));
  },
};
function Rd() {
  const t = o.fbk || "idea";
  return (
    "<h3>💬 " +
    a("Отзывы и предложения") +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:13.5px">' +
    a("Сообщение придёт разработчику Million в Telegram. Он сможет ответить вам в личные сообщения.") +
    '</p><div class="seg" style="grid-template-columns:repeat(3,1fr)">' +
    [
      ["idea", "💡 " + a("Идея")],
      ["bug", "🐞 " + a("Ошибка")],
      ["rev", "⭐ " + a("Отзыв")],
    ]
      .map(([e, n]) => '<button data-a="fbk" data-x="' + e + '" aria-pressed="' + (t === e) + '"><b>' + n + "</b></button>")
      .join("") +
    '</div><textarea class="field" id="fbt" maxlength="2000" rows="6" style="margin-top:12px;min-height:140px;resize:vertical" placeholder="' +
    a("Что улучшить, что не работает, что понравилось…") +
    '">' +
    y(o.fbd || "") +
    '</textarea><div class="err" id="fberr"></div><button class="btn primary wide" style="margin-top:12px" data-a="fbsend">' +
    a("Отправить") +
    "</button>"
  );
}
const V0 = {
    appshare() {
      const t = "https://t.me/" + Yn + "/" + is,
        e = a(
          "Million — фитнес-ассистент в Telegram: тренировки, программа, КБЖУ, контроль техники, прогресс и тренер в одном месте. Попробуй!",
        );
      try {
        if (B && B.openTelegramLink) {
          $e(t, e);
          return;
        }
      } catch {}
      try {
        if (navigator.share) {
          navigator.share({ title: "Million", text: e, url: t });
          return;
        }
      } catch {}
      ms(t);
    },
    fbopen() {
      ((o.confirm = null), H(Rd(), "fb"));
    },
    fbk(t) {
      const e = w("#fbt");
      (e && (o.fbd = e.value), (o.fbk = t), H(Rd(), "fb"));
    },
    async fbsend() {
      const t = w("#fbt"),
        e = String((t && t.value) || "").trim(),
        n = w("#fberr");
      if (e.length < 3) {
        (n && (n.textContent = a("Напишите пару слов.")), t && t.focus());
        return;
      }
      if (!ht) {
        n && (n.textContent = a("Откройте Million в Telegram, чтобы отправить сообщение."));
        return;
      }
      const s = w('[data-a="fbsend"]');
      s && ((s.disabled = !0), (s.textContent = a("Отправляем…")));
      const i = await _t("/api/feedback", {
        t: e.slice(0, 2e3),
        k: o.fbk || "idea",
        v: Hi,
        m: o.home === "coach" ? "coach" : "me",
        lg: Q,
      }).catch(() => null);
      if (i && i.ok) {
        ((o.fbd = ""),
          k("ok"),
          H(
            "<h3>✅ " +
              a("Спасибо!") +
              '</h3><p style="margin:8px 0 16px">' +
              a("Сообщение отправлено разработчику. Если нужен ответ — он напишет вам в Telegram.") +
              '</p><button class="btn primary wide" data-a="close">' +
              a("Готово") +
              "</button>",
            "fbok",
          ));
        return;
      }
      (s && ((s.disabled = !1), (s.textContent = a("Отправить"))),
        n &&
          (n.textContent =
            i && i.error === "limit"
              ? a("Слишком много сообщений сегодня. Попробуйте завтра.")
              : a("Не удалось отправить. Проверьте интернет и попробуйте ещё раз.")));
    },
  },
  Jl = "tb_pedraft",
  Y0 = ["plan", "ppick", "gen", "gmadd"];
function KbH(k, v) {
  try {
    return v != null && localStorage.getItem(k) === String(v);
  } catch {
    return !1;
  }
}
function KbS(k, v) {
  try {
    localStorage.setItem(k, String(v));
  } catch {}
}
function KbX(f, x) {
  return (
    '<button class="kbx" data-a="' + f + '"' + (x != null ? ' data-x="' + x + '"' : "") + ' aria-label="' + a("Скрыть") + '">×</button>'
  );
}
function Fs() {
  try {
    localStorage.removeItem(Jl);
  } catch {}
}
function Xl() {
  try {
    const t = JSON.parse(localStorage.getItem(Jl) || "null");
    return t && t.pe && Array.isArray(t.pe.items) ? t : null;
  } catch {
    return null;
  }
}
function fo(t) {
  const e = n => (typeof n == "string" && n.trim() !== "" && !isNaN(n) ? +n : (n ?? ""));
  return JSON.stringify([
    t.date || "",
    String(t.name || "").trim(),
    t.who || "",
    (t.items || []).map(n => [
      n.x + (n.u ? "|" + n.u : ""),
      (n.s || []).map(s => {
        const i = s.map(e);
        for (; i.length && (i[i.length - 1] === "" || (i[i.length - 1] === 0 && i.length > 2));) i.pop();
        return i;
      }),
      String(n.c || "").trim(),
      n.ss ? 1 : 0,
    ]),
  ]);
}
function GPr(di, on0, op, qt) {
  try {
    const t = o.gen,
      D = t && Je(t),
      v = D && D[di];
    if (!v) return;
    const who = o.home === "coach" && Se() && t.who != null ? Y(t.who, 30) : null;
    if (t.who != null && o.home === "coach" && !who) return;
    const T = mt(),
      WP = /^(Тиж\.|Нед\.|Wk) \d+ · /,
      lb = (x, i) => [x.n, "День " + (i + 1), "Day " + (i + 1)].filter(Boolean).map(z => String(z).replace(WP, "").trim().toLowerCase()),
      nm = N =>
        String(N.name || "")
          .replace(WP, "")
          .trim()
          .toLowerCase(),
      nr = N =>
        Y(N.name || "", 60)
          .trim()
          .toLowerCase(),
      CB = who && String(t.manWho || "") === "c:" + who.toLowerCase(),
      mine = lb(v, di).concat(on0 ? [String(on0).replace(WP, "").trim().toLowerCase()] : []),
      oth = new Set(D.flatMap((x, i) => (i === di ? [] : lb(x, i)))),
      M0 = Ms(v),
      S = [],
      XK = L =>
        (L || [])
          .map(e =>
            String(o.ex[e.x] || "")
              .trim()
              .toLowerCase(),
          )
          .join("|"),
      XM = [XK(M0), op ? XK(op) : ""].filter(Boolean),
      XO = new Set(D.flatMap((x, i) => (i === di ? [] : [XK(Ms(x))])));
    let n = 0;
    o.plans.forEach(N => {
      const KM = XM.includes(XK(N.items)) && !XO.has(XK(N.items));
      if (!(N.gen || CB || KM) || N.done || N.st === "done" || N.date < T || !(who ? I(N.who, who) : !N.who)) return;
      if (!(v.sp && N.id === v.sp) && (N.gd != null ? N.gd !== di : !(KM || [nm(N), nr(N)].some(x => mine.includes(x) && !oth.has(x)))))
        return;
      const M = JSON.parse(JSON.stringify(M0)),
        nn = (String(N.name || "").match(WP) || [""])[0] + (v.n || a("День") + " " + (di + 1));
      if (fo(Object.assign({}, N, { items: SoI(M), name: nn })) === fo(Object.assign({}, N, { items: SoI(N.items) }))) return;
      ((N.items = M), (N.name = nn), N.gen && (N.gd = di), n++, N.sent && ((N.chg = Date.now()), S.push(N)));
    });
    if (!n) return n;
    /* bug 16.12 (coach «Ан»): the days below are «based» on these plans (vl rebuilds them when bsig differs); a day edit changed the plans but not bsig, so the NEXT day edit was thrown away (rebuilt from the old plans) — every 2nd comment change was lost */ {
      const W = who || (t.who == null ? null : void 0);
      W !== void 0 && t.based && (W ? I(t.based, W) : t.based === "@me") && ((t.bsig = BSg(ml(W))), ln());
    }
    (jt(), A());
    if (qt) {
      S.length && Qs(S[0], 1, S);
      return n;
    }
    const m = a(who ? "Обновлено тренировок клиента: " : "Обновлено тренировок: ") + n;
    S.length ? (tt(m), Qs(S[0], 1, S).then(ok => ok && tt(m + a(" — изменения отправлены")))) : tt(m);
    return n;
  } catch {
    return 0;
  }
}
function J0() {
  const t = o.pe;
  if (t) {
    if ((Jt === "plan" && Et(), t.id && t._tpl == null)) {
      const e = o.plans.find(n => n.id === t.id);
      if (e && fo(Object.assign({}, e, { items: SoI(e.items) })) === fo(Object.assign({}, t, { items: SoI(t.items) }))) {
        Fs();
        return;
      }
    }
    if (t._tpl != null) {
      const e = o.gen && Je(o.gen)[t._tpl];
      e &&
        ((on0, op) => {
          ((e.pi = JSON.parse(JSON.stringify(t.items))),
            e.pi.length && delete e.pi[0].ss,
            (e.n = Y(t.name, 60)),
            ln(),
            GPr(t._tpl, on0, op));
        })(e.n, JSON.parse(JSON.stringify(Ms(e))));
      return;
    }
    if (!t.items.length && !t.name && !t.who) {
      Fs();
      return;
    }
    try {
      localStorage.setItem(Jl, JSON.stringify({ at: Date.now(), pe: t, so: SoM(t.items) }));
    } catch {}
  }
}
function Ql() {
  try {
    Jt === "plan" || Jt === "ppick" ? J0() : Jt === "gen" && Pt();
  } catch {}
}
let wn = null;
function vn() {
  if (wn) return wn;
  try {
    wn = JSON.parse(localStorage.getItem("tb_onb") || "null");
  } catch {}
  if (!wn) {
    const t =
      !o.hist.some(e => !/^demo/.test(String(e.id))) &&
      !o.plans.some(e => !/^pdemo/.test(String(e.id)) && !e.from) &&
      !(o.cl && o.cl.length) &&
      !(o.mp && o.mp.me && o.mp.me.t);
    ((wn = { at: Date.now(), fresh: t ? 1 : 0, hide: 0, w: t ? 0 : 1 }), sa());
  }
  return wn;
}
function sa() {
  try {
    localStorage.setItem("tb_onb", JSON.stringify(wn));
  } catch {}
}
function FnS() {
  try {
    if (!Ot || !ht || o.demo || K.owner || !K.ready) return;
    let m = 0;
    X0().forEach((s, i) => {
      s.ok && (m |= 1 << i);
    });
    rg().forEach((s, i) => {
      s.ok && (m |= 32 << i);
    });
    const p = +(localStorage.getItem("tb_fn") || 0);
    if (!m || (m | p) === p) return;
    _t("/api/status", { fn: m })
      .then(r => {
        r && !r.error && localStorage.setItem("tb_fn", String(m | p));
      })
      .catch(() => {});
  } catch {}
}
function X0() {
  const t = o.hist.filter(s => !/^demo/.test(String(s.id))).length,
    e = o.plans.some(s => !s.who && !/^pdemo/.test(String(s.id))),
    n = !!(o.mp && o.mp.me && o.mp.me.t && o.mp.me.t.k),
    c = ObGet();
  return [
    {
      ok: e,
      t: a("Составьте программу тренировок"),
      s: a("2 минуты: цель, дни в неделю, где тренируетесь"),
      a: c && c.dn ? "genopen" : "onbme",
    },
    { ok: t >= 1, t: a("Первая тренировка по программе"), s: a("Million подскажет вес, повторы и отдых"), a: "onbgo" },
    { ok: n, t: a("Рассчитайте КБЖУ и меню"), s: a("Норма калорий и меню под вашу цель"), a: "qfood" },
    { ok: t >= 2, t: a("Вторая тренировка"), s: a("Million подберёт веса по прошлой тренировке"), a: "onbgo" },
    { ok: t >= 3, t: a("Третья тренировка"), s: a("Три тренировки — и это уже привычка. Здесь появится первый прогресс"), a: "onbgo" },
  ];
}
function Q0() {
  const t = vn();
  return !!(t.fresh && !t.hide && Date.now() - t.at < Math.max(10, K.td || 7) * 864e5 && !K.owner && o.home !== "coach" && !Rs());
}
function Z0() {
  if (!Q0()) return "";
  const t = X0(),
    pl = t[0].ok,
    ob = ObUn();
  /* the first-entry chat was left half-way: the first item opens it at the same place */
  ob &&
    Object.assign(t[0], {
      ok: !1,
      a: "onbme",
      b: a("Продолжить"),
      s:
        ob.s === "cal"
          ? LT([
              "Программа уже в календаре. Осталось выбрать время напоминаний",
              "Програма вже в календарі. Лишилося обрати час нагадувань",
              "Your program is in the calendar. Just pick a reminder time",
            ])
          : LT(["Продолжите с того места, где остановились", "Продовжіть з того місця, де зупинилися", "Pick up where you left off"]),
    });
  const e = t.filter(l => l.ok).length,
    n = t.findIndex(l => !l.ok),
    s =
      K.trial && K.until
        ? Math.max(0, Math.ceil((K.until * 1e3 - Date.now()) / 864e5))
        : Math.max(0, (K.td || 7) - Math.floor((Date.now() - wn.at) / 864e5));
  let i =
    '<section class="onbc"><div class="onbh"><div><div class="eyebrow">' +
    a("Первые {n} дней").replace("{n}", K.td || 7) +
    (s ? " · " + s + " " + a("дн. бесплатного доступа") : "") +
    "</div><h2>" +
    a("Ваш старт в Million") +
    '</h2></div><button class="onbx" data-a="onbhide" aria-label="' +
    a("Скрыть") +
    '">×</button></div><div class="onbbar"><i style="width:' +
    Math.round((e / t.length) * 100) +
    '%"></i></div><span class="onbn">' +
    e +
    " / " +
    t.length +
    "</span>" +
    (() => {
      const l = lg();
      if (!l || !pl) return "";
      const r = l.date === mt();
      return (
        '<div class="onbnx"><span>' +
        (r ? "🔥 " + a("Сегодня тренировка") : "📅 " + a("Следующая тренировка") + " · " + E(l.date)) +
        ": <b>" +
        y(l.name || a("Тренировка")) +
        "</b></span>" +
        (r ? '<button class="btn primary" data-a="pstart" data-x="' + y(l.id) + '">' + a("Начать") + "</button>" : "") +
        "</div>"
      );
    })();
  return n < 0
    ? i +
        '<div class="onbdone"><b>🏆 ' +
        a("Отлично! Три тренировки по своей программе") +
        '</b><p class="muted">' +
        a("Продолжайте: программа, история, веса и меню сохранятся с подпиской.") +
        "</p>" +
        (K.trial ? '<button class="btn primary wide" data-a="tiers">' + a("Оформить подписку") + "</button>" : "") +
        '<button class="link" data-a="onbhide" style="display:block;margin:10px auto 0">' +
        a("Скрыть") +
        "</button></div></section>"
    : ((i +=
        '<ol class="onbl">' +
        t
          .map(
            (l, r) =>
              '<li class="' +
              (l.ok ? "ok" : r === n ? "nx" : "") +
              '"><span class="onbi">' +
              (l.ok ? "✓" : r + 1) +
              '</span><span class="onbt"><b>' +
              l.t +
              "</b>" +
              (r === n ? "<small>" + l.s + "</small>" : "") +
              "</span>" +
              (r === n
                ? '<button class="btn primary" data-a="' +
                  l.a +
                  '">' +
                  (l.b || (l.a === "onbgo" ? a("Начать") : a("Сделать"))) +
                  "</button>"
                : "") +
              "</li>",
          )
          .join("") +
        "</ol>"),
      i + "</section>");
}
function tg() {
  const t = (e, n, s, i) =>
    '<button class="qbtn" data-a="' +
    e +
    '"><span class="qi">' +
    n +
    "</span><span><b>" +
    s +
    "</b><small>" +
    i +
    '</small></span><span class="go">›</span></button>';
  return (
    '<div class="onbw"><div class="onbwl">' +
    Rt.logo +
    "</div><h3>" +
    a("Добро пожаловать в Million") +
    '</h3><p class="muted">' +
    a("{n} дней полного доступа бесплатно. С чего начнём?").replace("{n}", K.td || 7) +
    '</p><div class="qmenu">' +
    t("onbme", Rt.logo, a("Тренироваться самому"), a("Составим программу под вашу цель за 2 минуты")) +
    t("onbhave", Rt.chat, a("У меня есть тренер"), a("Тренер пришлёт план ссылкой — он появится здесь сам")) +
    t("coaches", Rt.find, a("Найти тренера"), a("Онлайн или в вашем зале")) +
    t("onbcoach", Rt.card, a("Я тренер"), a("Клиенты, планы, оплаты и отчёты в одном месте")) +
    "</div>" +
    (o.demo
      ? '<p class="muted" style="font-size:12.5px;margin:12px 2px 0">' +
        a("На главном экране пока примеры тренировок — их можно очистить.") +
        "</p>"
      : "") +
    "</div>"
  );
}
function Dd(t) {
  try {
    t = t || 0;
    const e = vn();
    if (!e.fresh || e.w) return;
    if (!K.ready || !w("#sheet").hidden || o.act) {
      t < 120 && setTimeout(() => Dd(t + 1), 1e3);
      return;
    }
    if (((e.w = 1), sa(), K.owner || Rs())) return;
    H(tg(), "welcome");
  } catch {}
}
const gS = () => (o.act && o.act.sets ? o.act.sets.length : 0),
  gAll = () => {
    const t = [...document.querySelectorAll("#view .ex[data-ex]")];
    return (
      !document.querySelector("#view .ex.open [data-a=sck][aria-pressed=false],#view .ex.open [data-a=cdone]") &&
      (!t.length || t.every(e => o.act.sets.some(n => String(n[0]) === e.dataset.ex)) || !document.querySelector("#view .ex.open"))
    );
  },
  eg = [
    {
      k: "g1_go",
      sel: "#view [data-a=onbgo],#view [data-a=pstart]",
      when: () => !o.act && ng() === 0 && !ObUn(),
      t: [
        "Ваша программа готова. Нажмите «Начать» — Million проведёт вас по первой тренировке: подскажет, куда нажимать, какой вес взять и сколько отдыхать.",
        "Ваша програма готова. Натисніть «Почати» — Million проведе вас першим тренуванням: підкаже, куди натискати, яку вагу взяти і скільки відпочивати.",
        "Your program is ready. Tap “Start” — Million will guide you through your first workout: where to tap, what weight to use and how long to rest.",
      ],
    },
    {
      k: "g1_time",
      sel: "#view #elapsed",
      when: () => !!o.act && ng() === 0,
      t: [
        "Это часы тренировки — они идут с момента старта. Нужно отойти? Нажмите «Пауза»: часы остановятся, пока вы не вернётесь.",
        "Це годинник тренування — він іде з моменту старту. Треба відійти? Натисніть «Пауза»: годинник зупиниться, доки ви не повернетеся.",
        "This is the workout clock — it runs from the moment you started. Need to step away? Tap “Pause” and the clock stops until you’re back.",
      ],
    },
    {
      k: "g1_ex",
      sel: "#view .ex.open header",
      when: () => !!o.act && ng() === 0,
      t: [
        "Это упражнение, которое вы делаете сейчас. Чтобы открыть другое, нажмите на его название. Когда закончите это, откроется следующее.",
        "Це вправа, яку ви робите зараз. Щоб відкрити іншу, натисніть на її назву. Коли закінчите цю, відкриється наступна.",
        "This is the exercise you’re doing now. To open another one, tap its name. When you finish this one, the next one opens.",
      ],
    },
    {
      k: "g1_plan",
      sel: "#view .ex.open .wsplan",
      when: () => !!o.act && ng() === 0,
      t: [
        "Подход — это несколько повторов подряд без отдыха. Каждая строка ниже — один подход: сколько килограммов и сколько раз.",
        "Підхід — це кілька повторів поспіль без відпочинку. Кожен рядок нижче — один підхід: скільки кілограмів і скільки разів.",
        "A set is a few reps in a row with no rest. Each row below is one set: how many kilograms and how many times.",
      ],
    },
    {
      k: "g1_tech",
      sel: "#view .ex.open [data-a=biofor]",
      when: () => !!o.act && ng() === 0,
      t: [
        "Не знаете, как делать упражнение? Нажмите «Техника» — фигурка покажет движение, а подсветка — какие мышцы работают.",
        "Не знаєте, як робити вправу? Натисніть «Техніка» — фігурка покаже рух, а підсвітка — які м’язи працюють.",
        "Not sure how to do the exercise? Tap “Technique” — a figure shows the movement and highlights the muscles that work.",
      ],
    },
    {
      k: "g1_w",
      sel: '#view .ex.open input[data-sv$=":w"]',
      when: () => !!o.act && ng() === 0 && gS() === 0,
      t: [
        "Это вес для подхода. Million подобрал пробный вес по вашим данным. Легко — нажмите «+», тяжело — «−». Правильный вес: последние 2–3 повтора даются с усилием, но без потери техники.",
        "Це вага для підходу. Million підібрав пробну вагу за вашими даними. Легко — натисніть «+», важко — «−». Правильна вага: останні 2–3 повтори даються із зусиллям, але без втрати техніки.",
        "This is the weight for the set. Million picked a trial weight from your data. Too easy — tap “+”, too hard — “−”. The right weight: the last 2–3 reps take effort but your form stays clean.",
      ],
    },
    {
      k: "g1_r",
      sel: '#view .ex.open input[data-sv$=":r"]',
      when: () => !!o.act && ng() === 0 && gS() === 0,
      t: [
        "Повторы — сколько раз поднять вес в этом подходе. Сделали больше или меньше — поправьте число до того, как нажмёте ✓.",
        "Повтори — скільки разів підняти вагу в цьому підході. Зробили більше чи менше — виправте число до того, як натиснете ✓.",
        "Reps — how many times to lift the weight in this set. Did more or fewer? Fix the number before you tap ✓.",
      ],
    },
    {
      k: "g1_ck",
      sel: "#view .ex.open [data-a=sck][aria-pressed=false]",
      when: () => !!o.act && ng() === 0 && gS() === 0,
      t: [
        "Сделали подход — нажмите ✓. Подход сохранится, и сразу начнётся отсчёт отдыха.",
        "Зробили підхід — натисніть ✓. Підхід збережеться, і одразу почнеться відлік відпочинку.",
        "Finished the set? Tap ✓. The set is saved and the rest countdown starts right away.",
      ],
    },
    {
      k: "g1_rest",
      sel: ".rest:not([hidden])",
      when: () => !!o.act && ng() === 0 && gS() > 0,
      t: [
        "Это таймер отдыха между подходами. Когда он закончится, прозвучит сигнал — пора делать следующий подход. «−15» и «+15» меняют время на 15 секунд.",
        "Це таймер відпочинку між підходами. Коли він закінчиться, пролунає сигнал — час робити наступний підхід. «−15» і «+15» змінюють час на 15 секунд.",
        "This is the rest timer between sets. When it ends you’ll hear a signal — time for the next set. “−15” and “+15” change the time by 15 seconds.",
      ],
    },
    {
      k: "g1_next",
      sel: "#view .ex.open [data-a=sck][aria-pressed=false]",
      when: () => !!o.act && ng() === 0 && gS() === 1,
      t: [
        "Отдохнули — сделайте следующий подход и снова нажмите ✓. Вес и повторы можно менять в каждой строке.",
        "Відпочили — зробіть наступний підхід і знову натисніть ✓. Вагу й повтори можна змінювати в кожному рядку.",
        "Rested? Do the next set and tap ✓ again. You can change the weight and reps in every row.",
      ],
    },
    {
      k: "g1_type",
      sel: "#view .ex.open .wsn",
      when: () => !!o.act && ng() === 0 && gS() >= 2,
      t: [
        "Цветной номер — тип подхода. Нажмите на него, чтобы переключить: рабочий (основной) → разминка (лёгкий вес, чтобы разогреться) → подводящий (вес ближе к рабочему).",
        "Кольоровий номер — тип підходу. Натисніть на нього, щоб перемкнути: робочий (основний) → розминка (легка вага, щоб розігрітися) → підвідний (вага ближче до робочої).",
        "The colored number is the set type. Tap it to switch: working (the main one) → warm-up (light weight to get warm) → ramp-up (weight closer to working).",
      ],
    },
    {
      k: "g1_add",
      sel: "#view .ex.open .wrow",
      when: () => !!o.act && ng() === 0 && gS() >= 2,
      t: [
        "Смахните вправо — добавить подход. Смахните влево — удалить подход.",
        "Змахніть вправо — додати підхід. Змахніть вліво — видалити підхід.",
        "Swipe right — add a set. Swipe left — delete a set.",
      ],
    },
    {
      k: "g1_done",
      sel: "#view .ex.open [data-a=exdone]",
      when: () => !!o.act && ng() === 0 && gS() >= 2,
      t: [
        "Сделали все подходы — нажмите «Завершить упражнение». Откроется следующее упражнение.",
        "Зробили всі підходи — натисніть «Завершити вправу». Відкриється наступна вправа.",
        "Done with all sets? Tap “Finish exercise”. The next exercise opens.",
      ],
    },
    {
      k: "g1_swap",
      sel: "#view .ex.open [data-a=aswap]",
      when: () => !!o.act && ng() === 0 && gS() >= 4,
      t: [
        "Тренажёр занят или упражнение не подходит? Нажмите «Заменить» — Million предложит похожее упражнение на те же мышцы.",
        "Тренажер зайнятий або вправа не підходить? Натисніть «Замінити» — Million запропонує схожу вправу на ті самі м’язи.",
        "Machine taken or the exercise doesn’t suit you? Tap “Replace” — Million suggests a similar exercise for the same muscles.",
      ],
    },
    {
      k: "g1_cardio",
      sel: "#view .ex.open [data-a=cdone]",
      when: () => !!o.act && ng() === 0,
      t: [
        "Кардио — это ходьба, велотренажёр, бег и т. п. Сделайте его по плану и нажмите «Кардио выполнено».",
        "Кардіо — це ходьба, велотренажер, біг тощо. Зробіть його за планом і натисніть «Кардіо виконано».",
        "Cardio means walking, cycling, running and so on. Do it as planned and tap “Cardio done”.",
      ],
    },
    {
      k: "g1_fin",
      sel: "#view [data-a=finish]",
      when: () => !!o.act && ng() === 0 && gS() >= 4 && gAll(),
      t: [
        "Сделали все упражнения — нажмите «Завершить тренировку». Если что-то не успели, Million покажет, что осталось.",
        "Зробили всі вправи — натисніть «Завершити тренування». Якщо щось не встигли, Million покаже, що залишилось.",
        "Done with all exercises? Tap “Finish workout”. If you skipped something, Million shows what’s left.",
      ],
    },
    {
      k: "g1_res",
      sel: "#sheetBody .tiles",
      when: () => !o.act && ng() === 1,
      t: [
        "Это итог тренировки: сколько длилась, сколько отдыхали и тоннаж — сколько килограммов вы подняли всего за тренировку. Всё сохранится во вкладке «История».",
        "Це підсумок тренування: скільки тривало, скільки відпочивали і тоннаж — скільки кілограмів ви підняли загалом за тренування. Усе збережеться у вкладці «Історія».",
        "This is your workout summary: how long it took, how much you rested and the volume — the total kilograms you lifted. Everything is saved in the “History” tab.",
      ],
    },
    {
      k: "g1_ok",
      sel: "#sheetBody [data-a=close]",
      when: () => !o.act && ng() === 1,
      t: [
        "Нажмите «Готово». На главном экране — ваша следующая тренировка, веса из сегодняшней уже подставлены.",
        "Натисніть «Готово». На головному екрані — ваше наступне тренування, ваги з сьогоднішнього вже підставлено.",
        "Tap “Done”. Your next workout is on the main screen, already filled in with today’s weights.",
      ],
    },
    {
      k: "g2_go",
      sel: "#view [data-a=onbgo],#view [data-a=pstart]",
      when: () => !o.act && ng() === 1,
      t: [
        "Вторая тренировка. Веса уже взяты из прошлой. Нажмите «Начать» — покажу, как расти от тренировки к тренировке.",
        "Друге тренування. Ваги вже взято з минулого. Натисніть «Почати» — покажу, як рости від тренування до тренування.",
        "Second workout. The weights are taken from last time. Tap “Start” — I’ll show you how to progress from workout to workout.",
      ],
    },
    {
      k: "g2_time",
      sel: "#view #elapsed",
      when: () => !!o.act && ng() === 1,
      t: [
        "Чтобы мышцы росли, каждый раз делайте чуть больше, чем в прошлый: на 1 повтор больше или на 2,5 кг тяжелее, если было легко.",
        "Щоб м’язи росли, щоразу робіть трохи більше, ніж минулого разу: на 1 повтор більше або на 2,5 кг важче, якщо було легко.",
        "For your muscles to grow, do a little more each time: one more rep, or 2.5 kg more if it felt easy.",
      ],
    },
    {
      k: "g2_w",
      sel: '#view .ex.open input[data-sv$=":w"]',
      when: () => !!o.act && ng() === 1 && gS() === 0,
      t: [
        "Это вес с прошлой тренировки. Было легко — нажмите «+». Было тяжело — оставьте вес и попробуйте сделать на 1 повтор больше.",
        "Це вага з минулого тренування. Було легко — натисніть «+». Було важко — залиште вагу й спробуйте зробити на 1 повтор більше.",
        "This is last workout’s weight. Felt easy — tap “+”. Felt hard — keep the weight and try one more rep.",
      ],
    },
    {
      k: "g2_setc",
      sel: "#view .ex.open [data-a=setc]",
      when: () => !!o.act && ng() === 1,
      t: [
        "Можно оставить комментарий к подходу: «легко», «тяжело», «болит», «не нравится». После тренировки Million прочитает его и сам поправит следующие тренировки.",
        "Можна залишити коментар до підходу: «легко», «важко», «болить», «не подобається». Після тренування Million прочитає його й сам виправить наступні тренування.",
        "You can leave a comment on a set: “easy”, “hard”, “hurts”, “don’t like it”. After the workout Million reads it and adjusts your next workouts.",
      ],
    },
    {
      k: "g2_note",
      sel: "#view .ex.open textarea.cin",
      when: () => !!o.act && ng() === 1 && gS() >= 1,
      t: [
        "Заметка к упражнению — для себя: самочувствие, настройка тренажёра, техника. Слова «легко», «тяжело», «болит» Million тоже учтёт.",
        "Нотатка до вправи — для себе: самопочуття, налаштування тренажера, техніка. Слова «легко», «важко», «болить» Million теж врахує.",
        "An exercise note is for you: how you felt, machine settings, technique. Million also picks up words like “easy”, “hard”, “hurts”.",
      ],
    },
    {
      k: "g2_addex",
      sel: "#view [data-a=addex]",
      when: () => !!o.act && ng() === 1 && gS() >= 3,
      t: [
        "Хотите сделать что-то ещё? «+ Добавить упражнение» — из списка Million или своё. Оно добавится только в эту тренировку.",
        "Хочете зробити щось іще? «+ Додати вправу» — зі списку Million або свою. Вона додасться лише в це тренування.",
        "Want to do something extra? “+ Add exercise” — from Million’s list or your own. It’s added to this workout only.",
      ],
    },
    {
      k: "g2_fin",
      sel: "#view [data-a=finish]",
      when: () => !!o.act && ng() === 1 && gS() >= 4 && gAll(),
      t: [
        "Завершите тренировку — Million запомнит сегодняшние веса и подставит их в следующую.",
        "Завершіть тренування — Million запам’ятає сьогоднішні ваги й підставить їх у наступне.",
        "Finish the workout — Million remembers today’s weights and fills them into the next one.",
      ],
    },
    {
      k: "g2_res",
      sel: "#sheetBody .tiles",
      when: () => !o.act && ng() === 2,
      t: [
        "Сравните тоннаж с прошлой тренировкой: если он растёт — вы прогрессируете. Графики по каждому упражнению — во вкладке «Прогресс».",
        "Порівняйте тоннаж із минулим тренуванням: якщо він росте — ви прогресуєте. Графіки по кожній вправі — у вкладці «Прогрес».",
        "Compare the volume with last workout: if it grows, you’re progressing. Charts for every exercise are in the “Progress” tab.",
      ],
    },
    {
      k: "g3_go",
      sel: "#view [data-a=onbgo],#view [data-a=pstart]",
      when: () => !o.act && ng() === 2,
      t: [
        "Третья тренировка — последняя с подсказками. Нажмите «Начать».",
        "Третє тренування — останнє з підказками. Натисніть «Почати».",
        "Third workout — the last one with hints. Tap “Start”.",
      ],
    },
    {
      k: "g3_time",
      sel: "#view #elapsed",
      when: () => !!o.act && ng() === 2,
      t: [
        "Главное вы уже знаете. Сегодня — несколько приёмов, которые экономят время в зале.",
        "Головне ви вже знаєте. Сьогодні — кілька прийомів, що економлять час у залі.",
        "You know the basics. Today — a few tricks that save time in the gym.",
      ],
    },
    {
      k: "g3_move",
      sel: "#view .ex.open .dgh",
      when: () => !!o.act && ng() === 2,
      t: [
        "Хотите поменять порядок упражнений? Нажмите на упражнение, подержите и перетащите вверх или вниз. Удобно, если нужный тренажёр занят.",
        "Хочете змінити порядок вправ? Натисніть на вправу, потримайте й перетягніть вгору або вниз. Зручно, якщо потрібний тренажер зайнятий.",
        "Want to change the order? Press and hold an exercise, then drag it up or down. Handy when the machine you need is taken.",
      ],
    },
    {
      k: "g3_ss",
      sel: "#view .ex.open [data-a=ass]",
      when: () => !!o.act && ng() === 2,
      t: [
        "Суперсет — 2 упражнения подряд без отдыха между ними, отдых только после последнего. Можно связать 3 (трисет) или 4 (квадросет). Так тренировка проходит быстрее.",
        "Суперсет — 2 вправи поспіль без відпочинку між ними, відпочинок лише після останньої. Можна зв’язати 3 (трисет) або 4 (квадросет). Так тренування минає швидше.",
        "A superset is 2 exercises back to back with no rest in between — you rest only after the last one. You can link 3 (tri-set) or 4 (quad set). It makes the workout faster.",
      ],
    },
    {
      k: "g3_pause",
      sel: "#view [data-a=pause]",
      when: () => !!o.act && ng() === 2 && gS() >= 2,
      t: [
        "Пришлось отойти? Нажмите «Пауза» — время тренировки остановится.",
        "Довелося відійти? Натисніть «Пауза» — час тренування зупиниться.",
        "Had to step away? Tap “Pause” — the workout time stops.",
      ],
    },
    {
      k: "g3_fin",
      sel: "#view [data-a=finish]",
      when: () => !!o.act && ng() === 2 && gS() >= 4 && gAll(),
      t: [
        "Завершите третью тренировку — это уже привычка 💪",
        "Завершіть третє тренування — це вже звичка 💪",
        "Finish your third workout — it’s a habit now 💪",
      ],
    },
    {
      k: "g3_res",
      sel: "#sheetBody .tiles",
      when: () => !o.act && ng() === 3,
      t: [
        "Три тренировки позади! Дальше Million сам подбирает веса по вашим результатам.",
        "Три тренування позаду! Далі Million сам підбирає ваги за вашими результатами.",
        "Three workouts done! From now on Million picks your weights from your results.",
      ],
    },
    {
      k: "g_q",
      sel: '#view [data-a=help][data-x^="t:"]',
      when: () => !o.act && !!vn().g3,
      t: [
        "Это кнопка «?» — она есть на каждом экране. Нажмите её, если что-то непонятно: появятся подсказки.",
        "Це кнопка «?» — вона є на кожному екрані. Натисніть її, якщо щось незрозуміло: з’являться підказки.",
        "This is the “?” button — it’s on every screen. Tap it whenever something is unclear and hints will appear.",
      ],
    },
    {
      k: "c_add",
      m: "co",
      sel: "#view [data-a=cladd]",
      when: () => o.home === "coach" && !We().length,
      t: [
        "Добавьте первого клиента: имя, цель и формат — онлайн (занимается сам по вашему плану) или в зале с вами.",
        "Додайте першого клієнта: ім’я, мету та формат — онлайн (займається сам за вашим планом) або в залі з вами.",
        "Add your first client: name, goal and format — online (trains alone with your plan) or in the gym with you.",
      ],
    },
    {
      k: "c_card",
      m: "co",
      sel: "#view .clrow[data-a=clcardh]",
      when: () => o.home === "coach",
      t: [
        "Это карточка клиента: тренировки, программа, питание, оплаты, прогресс и отчёты — всё о нём в одном месте.",
        "Це картка клієнта: тренування, програма, харчування, оплати, прогрес і звіти — усе про нього в одному місці.",
        "This is the client card: workouts, program, nutrition, payments, progress and reports — everything in one place.",
      ],
    },
    {
      k: "c_gen",
      m: "co",
      sel: "#sheetBody [data-a=clgen]",
      when: () => o.home === "coach",
      t: [
        "Составьте клиенту программу на несколько недель — тренировки сами разложатся по дням в календаре.",
        "Складіть клієнту програму на кілька тижнів — тренування самі розкладуться по днях у календарі.",
        "Build the client a program for several weeks — the workouts are laid out on the calendar automatically.",
      ],
    },
    {
      k: "c_send",
      m: "co",
      sel: "#sheetBody [data-a=psend],#view [data-a=psend]",
      when: () => o.home === "coach",
      t: [
        "Отправьте план клиенту. Если клиент открыл вам доступ, план сам появится в его Million, иначе — по ссылке, без «Принять». Когда клиент получит план, у вас появится уведомление; после тренировки придёт отчёт.",
        "Надішліть план клієнту. Якщо клієнт відкрив вам доступ, план сам з’явиться в його Million, інакше — за посиланням, без «Прийняти». Коли клієнт отримає план, у вас з’явиться сповіщення; після тренування прийде звіт.",
        "Send the plan to the client. If the client gave you access, it appears in their Million by itself, otherwise through the link — nothing to accept. You get a notice when the client receives it, and a report after the workout.",
      ],
    },
    {
      k: "c_ask",
      m: "co",
      sel: "#sheetBody [data-a=shask]",
      when: () => o.home === "coach",
      t: [
        "Попросите клиента открыть вам доступ — тогда вы будете видеть его тренировки, питание и замеры без лишних сообщений.",
        "Попросіть клієнта відкрити вам доступ — тоді ви бачитимете його тренування, харчування й заміри без зайвих повідомлень.",
        "Ask the client to give you access — then you’ll see their workouts, nutrition and measurements without extra messages.",
      ],
    },
    {
      k: "c_pay",
      m: "co",
      sel: "#sheetBody [data-a=clpay]",
      when: () => o.home === "coach",
      t: [
        "Оплаты: сколько занятий осталось у клиента и кто должен. Million напомнит, когда абонемент закончится.",
        "Оплати: скільки занять залишилось у клієнта і хто винен. Million нагадає, коли абонемент закінчиться.",
        "Payments: how many sessions each client has left and who owes. Million reminds you when a membership runs out.",
      ],
    },
    {
      k: "c_cat",
      m: "co",
      sel: "#view [data-a=cdedit]",
      when: () => o.home === "coach" && We().length > 0,
      t: [
        "Заполните анкету тренера — клиенты из каталога Million смогут найти вас сами.",
        "Заповніть анкету тренера — клієнти з каталогу Million зможуть знайти вас самі.",
        "Fill in your coach profile — clients in the Million catalog can then find you.",
      ],
    },
  ],
  ng = () => Math.max(0, o.hist.filter(t => !/^demo/.test(String(t.id))).length - ((wn && wn.b0) || 0));
function ag() {
  try {
    const t = vn();
    return !!(
      t.fresh &&
      !t.gx &&
      (ng() < 3 || !t.g3 || !(t.tips || []).includes("g_q")) &&
      Date.now() - t.at < 45 * 864e5 &&
      !K.owner &&
      o.home !== "coach" &&
      !Rs()
    );
  } catch {
    return !1;
  }
}
function gOn() {
  try {
    return o.tab === "train" && (ng() < 3 || !vn().g3) && ag();
  } catch {
    return !1;
  }
}
function gFin() {
  return (
    '<div class="onbw"><div style="font-size:44px;line-height:1">🎓</div><h3>' +
    a("Сопровождение закончено") +
    '</h3><p class="muted">' +
    a("Вы сделали 3 тренировки с Million.") +
    '</p></div><div class="kbnote" style="margin:12px 0"><p>' +
    a(
      "Дальше подсказки не будут появляться сами. Если что-то непонятно — нажмите «?» вверху экрана: там объяснение всех кнопок этого экрана.",
    ) +
    '</p><p class="muted" style="margin-top:6px;font-size:13px">' +
    a("Там же включаются подсказки под каждой функцией.") +
    '</p></div><button class="btn primary wide" data-a="close">' +
    a("Понятно") +
    "</button>"
  );
}
let Ze = null;
function ui() {
  (clearTimeout(ui.t), (ui.t = setTimeout(og, 400)));
}
function bo() {
  const t = document.getElementById("gtip");
  (t && t.remove(), Ze && Ze.classList.remove("gfocus"), (Ze = null));
}
function sg() {
  try {
    const t = vn();
    return !!(t.co && !t.gx && Date.now() - t.co < 15 * 864e5 && !K.owner && !o.demo && o.home === "coach");
  } catch {
    return !1;
  }
}
function og() {
  const t = ag(),
    e = sg(),
    n = !w("#sheet").hidden;
  if (t && !n && !o.act && ng() >= 3 && !vn().g3) {
    ((vn().g3 = 1), sa());
    try {
      const h = JSON.parse(localStorage.getItem("tb_hseen") || "[]");
      for (const k of ["train", "client"]) h.includes(k) || h.push(k);
      localStorage.setItem("tb_hseen", JSON.stringify(h));
    } catch {}
    (bo(), H(gFin(), "gfin"));
    return;
  }
  if (!(t || e) || document.documentElement.classList.contains("kbopen")) {
    bo();
    return;
  }
  const s = vn();
  s.tips = s.tips || [];
  for (const i of eg) {
    if (s.tips.includes(i.k) || (i.m === "co" ? !e : !t) || n !== i.sel.startsWith("#sheetBody")) continue;
    let l = !1;
    try {
      l = i.when();
    } catch {}
    if (!l) continue;
    const r = [...document.querySelectorAll(i.sel)].find(u => u.getClientRects().length);
    if (!r) continue;
    const c = document.getElementById("gtip");
    if (c && c.dataset.k === i.k && Ze === r) {
      hi();
      return;
    }
    (bo(), (Ze = r), r.classList.add("gfocus"));
    const p = r.getBoundingClientRect();
    n
      ? (p.top < 70 || p.bottom > innerHeight - 180) && r.scrollIntoView({ block: "center" })
      : getComputedStyle(r).position !== "fixed" &&
        (p.top < 70 || p.bottom > innerHeight - 90) &&
        window.scrollBy({ top: p.top - innerHeight * 0.35, behavior: "instant" });
    const d = document.createElement("div");
    ((d.id = "gtip"),
      (d.dataset.k = i.k),
      d.setAttribute("role", "note"),
      (d.innerHTML =
        '<i class="garr"></i><p>' +
        y(i.t[Q === "uk" ? 1 : Q === "en" ? 2 : 0]) +
        '</p><div class="gbr"><button data-g="ok">' +
        a("Понятно") +
        '</button><button data-g="off" class="gsk">' +
        a("Не показывать подсказки") +
        "</button></div>"),
      document.body.appendChild(d),
      hi());
    return;
  }
  bo();
}
function hi() {
  const t = document.getElementById("gtip");
  if (!t || !Ze) return;
  const e = getComputedStyle(Ze).position === "fixed" || !!Ze.closest(".rest,#sheet");
  t.classList.toggle("insh", !!Ze.closest("#sheet"));
  const n = Ze.getBoundingClientRect(),
    s = t.offsetHeight,
    i = Math.min(320, innerWidth - 24),
    l = e ? n.top - s - 12 < 10 : n.bottom + s + 16 < innerHeight - 10;
  ((t.style.position = e ? "fixed" : "absolute"), (t.style.width = i + "px"));
  const r = Math.max(12, Math.min(innerWidth - i - 12, n.left + n.width / 2 - i / 2));
  t.style.left = r + "px";
  const c = l ? n.bottom + 12 : n.top - s - 12;
  ((t.style.top = (e ? c : c + window.scrollY) + "px"), t.classList.toggle("up", !l));
  const p = t.querySelector(".garr");
  p && (p.style.left = Math.max(14, Math.min(i - 26, n.left + n.width / 2 - r - 7)) + "px");
}
function Bd(t) {
  const e = vn();
  ((e.tips = e.tips || []), e.tips.includes(t) || (e.tips.push(t), sa()), bo(), ui());
}
(document.addEventListener(
  "click",
  t => {
    const e = t.target.closest && t.target.closest("#gtip [data-g]");
    if (e) {
      (t.preventDefault(), t.stopPropagation());
      const n = document.getElementById("gtip").dataset.k;
      if (e.dataset.g === "off") {
        const s = vn();
        ((s.gx = 1), sa(), bo());
      } else Bd(n);
      return;
    }
    if (Ze && Ze.contains(t.target)) {
      const n = document.getElementById("gtip");
      n && Bd(n.dataset.k);
    }
  },
  !0,
),
  addEventListener(
    "scroll",
    () => {
      Ze && hi();
    },
    { passive: !0, capture: !0 },
  ),
  addEventListener("resize", () => {
    Ze && hi();
  }));
function ig() {
  try {
    if (o.act || o.home === "coach" || o.demo) return "";
    const t = mt(),
      e = o.plans.filter(s => !s.who && !s.from);
    if (!e.some(s => s.gen) || e.some(s => !s.done && s.date >= t)) return "";
    const n = e
      .filter(s => s.gen)
      .map(s => s.date)
      .sort()
      .pop();
    return !n || Math.round((z(t) - z(n)) / 864e5) > 21 || KbH("tb_genx", n)
      ? ""
      : '<div class="kbnote kbc" style="margin:0 0 14px;border-color:var(--accent)">' +
          KbX("genendh", n) +
          "<p>🔄 <b>" +
          a("Программа тренировок закончилась") +
          '</b></p><p class="muted" style="font-size:13px;margin:4px 0 8px">' +
          a("Составьте новую на следующие недели — рабочие веса из ваших тренировок подставятся сами.") +
          '</p><button class="btn primary wide" data-a="genopen">' +
          a("Обновить программу") +
          "</button></div>";
  } catch {
    return "";
  }
}
function lg() {
  const t = mt();
  return (
    o.plans.filter(e => !e.who && !e.done && e.date >= t && !/^pdemo/.test(String(e.id))).sort((e, n) => (e.date < n.date ? -1 : 1))[0] ||
    null
  );
}
function rg() {
  const t = We(),
    e = t[0] || "";
  return [
    { ok: t.length > 0, t: a("Добавьте первого клиента"), s: a("Имя, цель и формат — онлайн или в зале"), a: "cladd" },
    {
      ok: o.plans.some(n => n.who && !/^pdemo/.test(String(n.id))),
      t: a("Составьте клиенту программу"),
      s: a("Million распишет тренировки по дням и весам"),
      a: "hgenc",
    },
    {
      ok: o.plans.some(n => n.who && (n.sent || n.sid || n.wsid)),
      t: a("Отправьте план клиенту"),
      s: a("Ссылкой в Telegram — план появится в его Million"),
      a: e ? "clcardh" : "cladd",
      x: e,
    },
    {
      ok: (o.cl || []).some(n => n.sh),
      t: a("Попросите доступ к прогрессу клиента"),
      s: a("Тренировки, питание и замеры клиента — у вас, уведомления — сами"),
      a: e ? "shask" : "cladd",
      x: e,
    },
    {
      ok: o.reps.some(n => !/^rdemo/.test(String(n.id))),
      t: a("Получите первый отчёт"),
      s: a("Клиент потренируется по плану — отчёт придёт вам в Million"),
      a: "",
    },
    { ok: !!(o.cd && o.cd.me && o.cd.me.p), t: a("Заполните анкету в каталоге"), s: a("Клиенты из Million найдут вас сами"), a: "cdedit" },
  ];
}
function Nd() {
  try {
    if (!Ot || !ht || !K.trial) return;
    _t("/api/status", { co: 1 })
      .then(t => {
        if (t && !t.error) {
          Object.assign(K, t, { ready: !0 });
          try {
            nt.set("acc", JSON.stringify(t));
          } catch {}
          A();
        }
      })
      .catch(() => {});
  } catch {}
}
function cg() {
  try {
    const l = vn();
    if (
      (!l.co && !o.demo && !We().length && !K.owner && ((l.co = Date.now()), sa()),
      !l.co || l.coh || Date.now() - l.co > 15 * 864e5 || K.owner || o.demo)
    )
      return "";
  } catch {
    return "";
  }
  const t = rg(),
    e = t.filter(l => l.ok).length,
    n = t.findIndex(l => !l.ok),
    s = K.trial && K.until ? Math.max(0, Math.ceil((K.until * 1e3 - Date.now()) / 864e5)) : 0;
  let i =
    '<section class="onbc"><div class="onbh"><div><div class="eyebrow">' +
    a("Первые 14 дней тренера") +
    (s ? " · " + s + " " + a("дн. бесплатного доступа") : "") +
    "</div><h2>" +
    a("Ваши клиенты в Million") +
    '</h2></div><button class="onbx" data-a="cohide" aria-label="' +
    a("Скрыть") +
    '">×</button></div><div class="onbbar"><i style="width:' +
    Math.round((e / t.length) * 100) +
    '%"></i></div><span class="onbn">' +
    e +
    " / " +
    t.length +
    "</span>";
  return n < 0
    ? i +
        '<div class="onbdone"><b>🏆 ' +
        a("Вы ведёте клиентов в Million") +
        '</b><p class="muted">' +
        a("С тарифом «Коуч» — все клиенты и анкета в каталоге. Без него один клиент остаётся бесплатно навсегда.") +
        "</p>" +
        (K.trial ? '<button class="btn primary wide" data-a="tiers">' + a("Оформить «Коуч»") + "</button>" : "") +
        '<button class="link" data-a="cohide" style="display:block;margin:10px auto 0">' +
        a("Скрыть") +
        "</button></div></section>"
    : ((i +=
        '<ol class="onbl">' +
        t
          .map(
            (l, r) =>
              '<li class="' +
              (l.ok ? "ok" : r === n ? "nx" : "") +
              '"><span class="onbi">' +
              (l.ok ? "✓" : r + 1) +
              '</span><span class="onbt"><b>' +
              l.t +
              "</b>" +
              (r === n ? "<small>" + l.s + "</small>" : "") +
              "</span>" +
              (r === n && l.a
                ? '<button class="btn primary" data-a="' +
                  l.a +
                  '"' +
                  (l.x ? ' data-x="' + y(l.x) + '"' : "") +
                  ">" +
                  a("Сделать") +
                  "</button>"
                : "") +
              "</li>",
          )
          .join("") +
        "</ol>"),
      i +
        '<p class="muted" style="font-size:12px;margin:10px 2px 0">' +
        a("Один клиент — бесплатно навсегда, даже без тарифа «Коуч».") +
        "</p></section>");
}
function dg() {
  if (!K.ready || K.owner || K.demo || K.plan === "open" || KbH("tb_subx", mt())) return "";
  const t = K.until * 1e3 - Date.now();
  return K.trial && t > 0 && t <= 864e5
    ? '<div class="kbnote kbc" style="margin:0 0 14px;border-color:var(--accent)">' +
        KbX("subh") +
        "<p>⏳ <b>" +
        a("Пробный период заканчивается завтра") +
        "</b> · " +
        Ia(K.until) +
        '</p><p class="muted" style="font-size:13px;margin:4px 0 8px">' +
        a("Оформите подписку, чтобы и дальше записывать тренировки, планы и питание.") +
        '</p><p class="muted" style="font-size:13px;margin:0 0 8px">🤝 ' +
        a("Занимаетесь с тренером? Планы, которые он вам присылает, можно выполнять без подписки.") +
        '</p><button class="btn primary" data-a="tiers">' +
        a("Выбрать тариф") +
        "</button></div>"
    : K.plan === "none"
      ? '<div class="kbnote kbc" style="margin:0 0 14px;border-color:var(--accent)">' +
        KbX("subh") +
        "<p>💪 <b>" +
        a("Пора начать тренировки!") +
        '</b></p><p class="muted" style="font-size:13px;margin:4px 0 8px">' +
        a("Ваши тренировки, планы и прогресс сохранены. Оформите подписку — и продолжайте.") +
        '</p><p class="muted" style="font-size:13px;margin:0 0 8px">🤝 ' +
        a("Занимаетесь с тренером? Планы, которые он вам присылает, можно выполнять без подписки.") +
        '</p><button class="btn primary" data-a="tiers">' +
        a("Выбрать тариф") +
        "</button></div>"
      : "";
}
function Rs() {
  try {
    return LPs() && !(K.cc && HSh()) ? !1 : K.cc ? !0 : pg();
  } catch {
    return !1;
  }
}
function pg() {
  const t = Date.now() - 12096e5;
  let e = 0;
  try {
    e = +localStorage.getItem("tb_cok") || 0;
  } catch {}
  return e > t && o.plans.some(n => n.from && !n.who && n.rcv && n.rcv > t);
}
function ug() {
  const t = Xl();
  if (!t || (Jt === "plan" && o.pe)) return "";
  const e = t.pe;
  {
    const n = e.id && o.plans.find(s => s.id === e.id);
    if (n && fo(Object.assign({}, n, { items: SoI(n.items) })) === fo(Object.assign({}, e, { items: SoI(e.items) }))) return (Fs(), "");
  }
  if (KbH("tb_pedx", t.at)) return "";
  return (
    '<div class="kbnote kbc" style="margin:0 0 14px">' +
    KbX("pedrafth") +
    "<p>📝 <b>" +
    a("Незаконченный план") +
    "</b>" +
    (e.who ? " · " + y(e.who) : "") +
    (e.date ? " · " + E(e.date) : "") +
    " · " +
    e.items.length +
    " " +
    a("упр.") +
    '</p><p class="muted" style="font-size:13px;margin:4px 0 8px">' +
    a("Окно закрылось до сохранения. Всё, что вы ввели, сохранено.") +
    '</p><div class="btnrow"><button class="btn primary" data-a="pedraft">' +
    a("Продолжить") +
    '</button><button class="btn" data-a="pedraftx">' +
    a("Удалить") +
    "</button></div></div>"
  );
}
let Id = !1;
const yo = (() => {
  try {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
})();
let wo = 0;
