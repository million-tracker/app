function RmS0() {
  if (!RmOk() || o.home === "coach") return "";
  const on = !!RM.t && !RM.off && !RmNo();
  return (
    '<button class="bwrow" data-a="rmset"><span class="bi">' +
    RmIc +
    "</span><span>" +
    a("Напоминания о тренировках") +
    ": <b>" +
    (on ? RM.t : a("выкл.")) +
    '</b></span><span class="go">' +
    a("Настроить") +
    "</span></button>"
  );
}
function bu() {
  return (
    '<button class="bwrow" data-a="lang"><span class="bi">' +
    Rt.lang +
    "</span><span>" +
    a("Язык") +
    ": <b>" +
    Ha.find(t => t[0] === Q)[1] +
    '</b></span><span class="go">' +
    a("Выбрать язык") +
    "</span></button>"
  );
}
const K = { plan: "open", until: 0, trial: !1, prices: { lite: 150, coach: 450 }, ready: !1 },
  ac = { none: 0, lite: 1, coach: 2, open: 2 },
  de = t => ac[K.plan] >= ac[t];
function Qi(t, e, n) {
  try {
    if (!Ot || !ht || K.owner || !t) return;
    const s = (o.cl || []).find(i => I(i.n, t));
    if (!s || !s.sh) return;
    _t("/api/coach/cov", n ? { to: s.sh, off: 1 } : { to: s.sh, last: e }).catch(() => {});
  } catch {}
}
function Do() {
  let t = "";
  try {
    t = localStorage.getItem("tb_free1") || "";
  } catch {}
  const e = typeof We == "function" ? We() : [];
  return t && e.some(n => I(n, t)) ? t : e[0] || "";
}
function Be(t) {
  if (de("coach") || !K.ready || K.plan === "open") return !0;
  if (!RC()) return !1;
  const e = Do();
  return e ? !!t && I(e, t) : !0;
}
function sc() {
  return de("coach") || !K.ready || K.plan === "open" ? !0 : RC() && !Do();
}
const Se = () => !0;
async function _t(t, e) {
  const n = await fetch(Ot.replace(/\/$/, "") + t, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(Object.assign({ initData: B.initData }, e || {})),
  });
  if (!n.ok) throw new Error("api " + n.status);
  const s = await n.json();
  try {
    s &&
      (s.cc === !0 || (!("cc" in s) && !s.error)) &&
      (t === "/api/mplan/get" || t === "/api/mplan/many") &&
      localStorage.setItem("tb_cok", String(Date.now()));
  } catch {}
  return s;
}
async function yu() {
  if (!(
    !ht ||
    !Ot ||
    !B.requestWriteAccess ||
    !(B.isVersionAtLeast && B.isVersionAtLeast("6.9")) ||
    !K.trial ||
    K.owner ||
    (await nt.get(["wa"])).wa
  )) {
    nt.set("wa", "1");
    try {
      B.requestWriteAccess(e => {
        // the bot may write now: read the status again, or the app keeps «the bot can't message you» (K.nm)
        e &&
          _t("/api/status", { wa: 1 })
            .then(() => Zs())
            .catch(() => {});
      });
    } catch {}
  }
}
async function Zs() {
  try {
    await wu();
  } finally {
    _g();
  }
}
async function wu() {
  if (!Ot || !ht) {
    Object.assign(K, { plan: ht ? "open" : "coach", demo: !ht, ready: !0 });
    return;
  }
  try {
    let t = 0;
    try {
      t = vn().rc || (We && We().length > 0) ? 1 : 0;
    } catch {}
    const e = await _t("/api/status", t ? { co: 1 } : {}),
      n0 = RmNo();
    (Object.assign(K, e, { ready: !0, err: !1 }), nt.set("acc", JSON.stringify(e)));
    try {
      e.sh && !As() && !localStorage.getItem("tb_shx") && (kl({ on: 1 }), setTimeout(() => Es(!0), 3e3));
    } catch {}
    try {
      const st = JSON.parse(localStorage.getItem("tb_tip") || "{}") || {};
      !!st.off !== !!e.tipOff && "tipOff" in e && ((st.off = !!e.tipOff), localStorage.setItem("tb_tip", JSON.stringify(st)));
    } catch {}
    RmV(e);
    n0 !== RmNo() && (RmR(), RemS());
  } catch {
    const e = await nt.get(["acc"]),
      n = zt(e.acc, null);
    n && n.until * 1e3 > Date.now() ? Object.assign(K, n, { ready: !0, err: !0 }) : Object.assign(K, { plan: "open", ready: !0, err: !0 });
  }
}
const Na = t => (t === "coach" ? a("Коуч") : t === "lite" ? a("Лайт") : ""),
  Ia = t => {
    const e = new Date(t * 1e3);
    return e.getDate() + " " + Mn[e.getMonth()];
  };
function vu() {
  if (K.plan === "open") return "";
  let t;
  return (
    K.demo
      ? (t = a("Тариф") + ": <b>" + Na("coach") + "</b> · " + a("демо"))
      : K.plan === "none"
        ? (t = a("Подписка не активна"))
        : K.owner
          ? (t = a("Тариф") + ": <b>" + Na("coach") + "</b> · " + a("владелец, бесплатно"))
          : K.gift && !K.trial
            ? (t =
                a("Тариф") +
                ": <b>" +
                Na(K.plan) +
                "</b> · " +
                (K.until * 1e3 - Date.now() > 50 * 365 * 864e5 ? a("подарок навсегда") : a("подарок до ") + Ia(K.until)))
            : K.trial
              ? (t = a("Пробный период") + ": <b>" + Na(K.plan === "lite" ? "lite" : "coach") + "</b> " + a("до ") + Ia(K.until))
              : (t = a("Тариф") + ": <b>" + Na(K.plan) + "</b> " + a("до ") + Ia(K.until)),
    '<button class="bwrow" data-a="tiers"><span class="bi">' +
      Rt.plan +
      '</span><span class="sub">' +
      t +
      '</span><span class="go">' +
      a("Выбрать тариф") +
      "</span></button>"
  );
}
function to(t) {
  const e = K.prices || { lite: 150, coach: 450 },
    n = (s, i) => {
      const l = !K.demo && ((K.owner && s === "coach") || (K[s] && K[s] * 1e3 > Date.now())),
        r = l;
      return (
        '<div class="tier' +
        (r ? " cur" : "") +
        '" id="tier_' +
        s +
        '"><span class="badge">' +
        i.badge +
        '</span><div class="tier-h"><h3>' +
        Na(s) +
        '</h3><span class="pr">' +
        e[s] +
        " ⭐ <small>/ 30 " +
        a("дней") +
        '</small></span></div><p class="tag">' +
        i.tag +
        '</p><p class="tdesc">' +
        i.desc +
        "</p>" +
        i.g
          .map(
            ([h, f]) =>
              '<div class="tget">' +
              h +
              '</div><ul class="tfeat">' +
              f.map(([c, p]) => "<li><b>" + c + "</b> " + p + "</li>").join("") +
              "</ul>",
          )
          .join("") +
        '<div class="tmain"><b>' +
        a("Главное преимущество:") +
        "</b> " +
        i.main +
        "</div>" +
        (r && K.owner
          ? '<div class="pct-msg">' + a("владелец, бесплатно") + "</div>"
          : r
            ? '<div class="pct-msg">' +
              a("Активен до ") +
              Ia(K[s]) +
              (K.gift && !K[s + "Renews"]
                ? " · " + a("подарок")
                : K[s + "Renews"]
                  ? a(", продлится автоматически")
                  : a(", автопродление выключено")) +
              "</div>"
            : s === "lite" && (K.owner || K.coach * 1e3 > Date.now())
              ? '<div class="pct-msg">' + a("Входит в тариф «Коуч»") + "</div>"
              : '<button class="btn ' +
                (s === "coach" ? "primary" : "") +
                ' wide" data-a="buy" data-x="' +
                s +
                '">' +
                a("Оформить за") +
                " " +
                e[s] +
                " ⭐</button>") +
        "</div>"
      );
    };
  return (
    "<h3>" +
    a("Тарифы Million") +
    "</h3>" +
    (t ? '<div class="why" style="margin-top:12px">' + t + "</div>" : "") +
    (K.owner ? '<p class="note">' + a("Вы владелец Million: «Коуч» включён бесплатно навсегда. Покупать ничего не нужно.") + "</p>" : "") +
    (K.trial
      ? '<p class="note">' +
        (K.plan === "lite"
          ? a("Сейчас идёт пробный период «Лайт» до ") +
            Ia(K.until) +
            ". " +
            a("Раздел для тренера бесплатно открывается только тренерам — «Я тренер» на главном экране.")
          : a("Сейчас идёт пробный период с полным доступом до ") + Ia(K.until) + ".") +
        "</p>"
      : "") +
    (K.demo ? '<p class="note">' + a("Это демо: оплата работает только в Telegram.") + "</p>" : "") +
    '<div class="tsum">' +
    [
      ["lite", a("Для себя")],
      ["coach", a("Для тренера")],
    ]
      .map(([s, b]) => {
        const c = !K.demo && ((K.owner && s === "coach") || (K[s] && K[s] * 1e3 > Date.now()));
        return (
          '<button class="tsumb' +
          (c ? " cur" : "") +
          '" data-a="tierjump" data-x="' +
          s +
          '"><small>' +
          b +
          "</small><b>" +
          Na(s) +
          "</b><span>" +
          e[s] +
          " ⭐ / 30 " +
          a("дней") +
          "</span>" +
          (c ? "<em>✓ " + a("ваш тариф") + "</em>" : '<em class="tmore">' + a("Подробнее") + " ↓</em>") +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    '<div class="tintro"><b>' +
    a("Программа для онлайн-тренеров прямо в Telegram.") +
    "</b><span>" +
    a("Одна программа вместо блокнотов, таблиц, десятков сообщений и бесконечных подсчётов.") +
    "</span><span>" +
    a("Тренировки, питание, рабочие веса, прогресс и отчётность — всё в одном месте, прямо в Telegram.") +
    '</span></div><div class="stack" style="margin-top:12px">' +
    n("lite", {
      badge: a("Для себя"),
      tag: a(
        "Не нужно знать всё о тренировках и питании с первого дня. Приложение само соберёт план под вашу цель, подскажет рабочие веса, посчитает нужные калории и составит меню.",
      ),
      desc: a("«Лайт» — понятный помощник для тренировок дома или в зале, который берёт расчёты и учёт на себя."),
      g: [
        [
          a("С чего начинается работа:"),
          [
            [
              a("Программа тренировок с прогрессией под ваши цели."),
              a("За 10 секунд соберёт план на 1–8 недель по календарю и будет каждую неделю повышать нагрузку."),
            ],
            [
              a("Подбор рабочих весов и учёт подходов."),
              a("Подскажет веса, сам посчитает объём, время и калории, а таймер отдыха подаст сигнал к следующему подходу."),
            ],
            [
              a("Расчёт КБЖУ и готовое меню под норму."),
              a("Посчитает КБЖУ под цель и составит меню через «Million составит» или сам посчитает приёмы при ручном вводе."),
            ],
          ],
        ],
        [
          a("Что ещё есть в тарифе:"),
          [
            [
              a("Симулятор техники."),
              a("93 анимированных упражнения на мужской и женской фигуре с нагрузкой по мышцам в процентах и кнопкой «🧬 Техника»."),
            ],
            [
              a("Дневник еды без чувства вины."),
              a(
                "Меню дня считается съеденным само. Ели иначе — поправьте день или добавьте еду вне меню: меняется только этот день, план остаётся, калории видны в календаре.",
              ),
            ],
            [
              a("Простые замены и копирование дней."),
              a("Замена на похожие продукты с теми же калориями, выбор из недавних и копирование дня."),
            ],
            [
              a("Свои планы и календарь."),
              a("Ручная сборка плана, разминка и суперсеты, весь месяц и перенос тренировок перетаскиванием."),
            ],
            [a("Прогресс в цифрах."), a("История весов по упражнениям, нагрузка по мышцам за неделю и график веса тела в одном месте.")],
            [a("Замеры тела."), a("Объёмы и вес на силуэте фигуры для наглядного прогресса и отправка тренеру одной ссылкой.")],
            [
              a("Разбор техники по видео."),
              a("По видео и отмеченным суставам посчитает углы и векторы нагрузки, подскажет ошибки и отправит разбор тренеру."),
            ],
            [
              a("Связь с тренером."),
              a("Поиск тренера по городу и залу, получение планов и отправка ему питания, замеров и разбора видео одной ссылкой."),
            ],
          ],
        ],
      ],
      main: a(
        "Не нужно самому придумывать программы, высчитывать калории в уме или вспоминать, сколько жали неделю назад. Приложение подсказывает шаги и фиксирует каждый ваш результат.",
      ),
    }) +
    n("coach", {
      badge: a("Для тренеров"),
      tag: a(
        "Профессиональная система управления тренировками и клиентами в Telegram. Вместо хаоса в чатах и таблицах — единое рабочее пространство для своих занятий и ведения подопечных.",
      ),
      desc: a(
        "«Коуч» помогает тренеру привлекать клиентов, быстрее готовить программы, контролировать выполнение и масштабировать работу без лишней рутины.",
      ),
      g: [
        [
          a("Ключевые инструменты работы:"),
          [
            [
              a("Анкета в каталоге тренеров."),
              a(
                "Клиенты находят по формату, городу и залу, пишут в Telegram, открывают соцсети в один клик; видна статистика просмотров при активной подписке.",
              ),
            ],
            [
              a("Программы на 1–8 недель и подбор рабочих весов."),
              a(
                "Сборка циклов через «Million составит» или вручную с переносом правок на следующие недели, разминкой, суперсетами и учётом блинов зала.",
              ),
            ],
            [
              a("Расчёт КБЖУ и план питания клиенту."),
              a("Считает КБЖУ по клиенту, собирает меню через «Million составит» или вручную и отправляет одной кнопкой."),
            ],
            [
              a("Неделя клиента и управление прогрессом на одном экране."),
              a(
                "Вся неделя в карточке, календарь месяца с переносом, отчёты факт/план, графики, замеры и сборка следующей тренировки в касание.",
              ),
            ],
            [
              a("Отправка одной ссылкой без лишних барьеров."),
              a("Тренировка, неделя или вся программа уходят одной ссылкой в Telegram без оплаты клиентом, а правки доходят сами."),
            ],
          ],
        ],
        [
          a("Остальные возможности для работы и роста:"),
          [
            [a("Все функции тарифа «Лайт»."), a("Полный набор инструментов для личных тренировок.")],
            [
              a("Все клиенты в одном месте."),
              a("Тренировки, питание, замеры и отчёты по каждому клиенту в единой базе, новые отчёты — с зелёной точкой."),
            ],
            [
              a("Проверка меню клиента."),
              a("Правка продуктов и граммовок присланного рациона с автоматическим расчётом КБЖУ и возвратом клиенту."),
            ],
            [
              a("Замеры и разбор техники клиента."),
              a("Ручной ввод замеров или запрос ссылкой, просмотр видеоразборов с углами и векторами и ответ своим разбором."),
            ],
          ],
        ],
      ],
      main: a(
        "Меньше ручного администрирования и переписок — больше системного контроля над прогрессом клиентов, качества сопровождения и роста вашей практики.",
      ),
    }) +
    '</div><p class="note">' +
    a(
      "Оплата в Telegram Stars. Подписка продлевается каждые 30 дней. Отменить можно в Telegram: Настройки → Мои звёзды. Помощь с оплатой: команда /paysupport в чате Million.",
    ) +
    '</p><div class="err" id="payerr"></div>'
  );
}
function $t(t, e, n) {
  if (de(t)) return n();
  (k("light"), H(to(e), "tiers"));
}
function xu() {
  return (
    "<h3>" +
    a("Язык интерфейса") +
    '</h3><div class="exlist" style="margin-top:14px">' +
    Ha.map(
      ([t, e]) =>
        '<button data-a="setlang" data-x="' +
        t +
        '" lang="' +
        t +
        '" aria-pressed="' +
        (t === Q) +
        '">' +
        e +
        (t === Q ? "<span>✓</span>" : "") +
        "</button>",
    ).join("") +
    '</div><p class="note">' +
    a("Приложение перезапустится на выбранном языке. Тренировки и планы сохранятся.") +
    "</p>"
  );
}
