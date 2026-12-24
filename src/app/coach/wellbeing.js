/* Client wellbeing check («Оценка состояния»): 10 questions, scale 1–10; travels by links like body measurements:
   coach → "w" link (request) → client form → "e" link (answers) → coach saves to client (storage "cwell"). r=1: high answer = bad. */
const WQ = [
  [
    "sleep",
    "Сон",
    "1 — совсем не выспались, 10 — спали идеально",
    0,
    "Недосып замедляет восстановление. Облегчите ближайшие тренировки и наладьте режим сна: взрослым нужно 7–9 часов.",
  ],
  [
    "morn",
    "Утренняя бодрость",
    "1 — разбитость, 10 — полны сил",
    0,
    "Утренняя разбитость — признак недовосстановления. Добавьте день отдыха или облегчите ближайшую тренировку.",
  ],
  [
    "doms",
    "Крепатура и усталость мышц",
    "1 — мышцы свежие, 10 — сильная боль и скованность",
    1,
    "Сильная крепатура — уменьшите объём и не нагружайте эти мышцы, пока боль не спадёт (обычно 1–3 дня).",
  ],
  [
    "joint",
    "Суставы и связки",
    "1 — сильный дискомфорт, 10 — полная лёгкость",
    0,
    "Дискомфорт в суставах — замените болезненные упражнения и снизьте вес. Если боль не проходит — к врачу.",
  ],
  [
    "mot",
    "Настрой и мотивация к тренировкам",
    "1 — нет сил и желания, 10 — максимальный драйв",
    0,
    "Мотивация упала — сделайте тренировку короче и проще, поставьте близкую понятную цель.",
  ],
  [
    "hr",
    "Пульс и переносимость нагрузки",
    "1 — тяжело дышать, пульс скачет, 10 — всё ровно и привычно",
    0,
    "Тяжело переносит нагрузку — снизьте интенсивность и удлините отдых. Если одышка или перебои пульса повторяются — к врачу.",
  ],
  [
    "app",
    "Аппетит",
    "1 — еда не лезет / тянет на срывы, 10 — ровный аппетит по плану",
    0,
    "Проблемы с аппетитом — проверьте, не слишком ли большой дефицит калорий, и распределите еду равномерно по дню.",
  ],
  [
    "gut",
    "Комфорт в ЖКТ",
    "1 — вздутие и тяжесть, 10 — полная лёгкость",
    0,
    "Дискомфорт в ЖКТ — посмотрите меню: клетчатка, жирное, продукты, которые плохо переносятся. Если повторяется — к врачу.",
  ],
  [
    "str",
    "Уровень стресса",
    "1 — спокойны, 10 — сильное напряжение",
    1,
    "Высокий стресс мешает восстановлению — снизьте нагрузку на 1–2 недели, добавьте прогулки и сон.",
  ],
  [
    "gen",
    "Общее самочувствие и водный баланс",
    "1 — отёки, головная боль или слабость, 10 — отличное состояние",
    0,
    "Отёки, головная боль или слабость — проверьте воду и соль, облегчите тренировку. Если держится — к врачу.",
  ],
];
let WL = null;
async function WLg() {
  if (WL) return WL;
  /* 24.12: a failed read is thrown, not «no answers yet»: the next save would replace what is stored */ const t = await nt.get(["cwell"]);
  WL || (WL = zt(t.cwell, {}));
  return ((!WL || typeof WL != "object" || Array.isArray(WL)) && (WL = {}), CkA("w", WL) + CiRk(WL) && WLs(), CkQ("cwell"), WL);
}
function WLs() {
  nt.set("cwell", JSON.stringify(WL));
}
const WN = (i, v) => (WQ[i][3] ? 11 - v : v),
  WIx = t => Math.round((t.reduce((s, v, i) => s + WN(i, v), 0) / t.length) * 10) / 10,
  WCl = n => (n >= 7 ? "ok" : n >= 5 ? "mid" : "low"),
  WF1 = n => String(n).replace(".", Q === "en" ? "." : ",");
function WLast(t) {
  const e = WL && Object.keys(WL).find(n => I(n, t));
  return e ? WL[e] : [];
}
function WRes(r, prev, me) {
  const ix = WIx(r.a),
    vd =
      ix >= 7.5
        ? a("Хорошее состояние — можно работать по плану.")
        : ix >= 5.5
          ? a("Есть отклонения — обратите внимание на отмеченные пункты.")
          : a(
              me
                ? "Плохое восстановление — облегчите нагрузку на неделю: меньше подходов, больше сна."
                : "Плохое восстановление — стоит облегчить нагрузку и поговорить с клиентом.",
            );
  return (
    '<div class="wlhd ' +
    WCl(ix) +
    '"><div><small>' +
    a("Готовность к нагрузке") +
    " · " +
    E(r.d) +
    "</small><b>" +
    WF1(ix) +
    "<span>/10</span></b></div><p>" +
    vd +
    '</p></div><div class="wll">' +
    WQ.map((q, i) => {
      const v = r.a[i],
        n = WN(i, v),
        c = WCl(n),
        pv = prev && prev.a ? WN(i, prev.a[i]) : null,
        dl = pv == null ? "" : n > pv ? '<i class="wdl up">▲</i>' : n < pv ? '<i class="wdl dn">▼</i>' : "";
      return (
        '<div class="wlr ' +
        c +
        '"><div class="wlt"><span>' +
        a(q[1]) +
        (q[3] ? " <em>(" + a("чем выше, тем хуже") + ")</em>" : "") +
        "</span><b>" +
        v +
        "/10" +
        dl +
        '</b></div><div class="wlbar"><i style="width:' +
        n * 10 +
        '%"></i></div>' +
        (n <= 5 ? '<p class="wlf"><b>' + a("Что сделать: ") + "</b>" + a(q[4]) + "</p>" : "") +
        "</div>"
      );
    }).join("") +
    "</div>"
  );
}
function WLv(t) {
  const L = WLast(t)
      .slice()
      .sort((x, z) => (x.d < z.d ? 1 : -1)),
    r = L[0];
  return (
    '<i id="clcardmark" data-n="' +
    y(t) +
    '" hidden></i><button class="link" data-a="clcard" data-x="' +
    y(t) +
    '" style="margin-bottom:6px">‹ ' +
    y(t) +
    '</button><h3 style="margin:0 0 4px">' +
    a("Оценка состояния") +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
    a(
      "10 вопросов о сне, восстановлении, суставах, пульсе, питании и стрессе. Клиент отвечает по шкале 1–10 за 2 минуты — вы видите, как он переносит нагрузку.",
    ) +
    '</p><button class="btn primary wide" data-a="wreq" data-x="' +
    y(t) +
    '">📩 ' +
    a(r ? "Отправить анкету снова" : "Отправить анкету клиенту") +
    "</button>" +
    (r
      ? (L.length >= 2
          ? '<div class="gcard" style="margin-top:14px"><div class="gh"><span class="gt">❤️ ' +
            a("Динамика состояния") +
            '</span></div><div class="chart">' +
            WChart(L) +
            "</div></div>"
          : "") +
        '<div style="margin-top:14px">' +
        WRes(r, L[1]) +
        "</div>" +
        (L.length > 1
          ? '<h2 style="margin-top:18px">' +
            a("Предыдущие ответы") +
            '</h2><div class="rows">' +
            L.slice(1, 12)
              .map(x => {
                const v = WIx(x.a);
                return '<div class="row"><span>' + E(x.d) + '</span><span class="num wlv ' + WCl(v) + '">' + WF1(v) + "/10</span></div>";
              })
              .join("") +
            "</div>"
          : "")
      : '<p class="muted" style="margin-top:14px">' +
        a("Анкету ещё не заполняли. Отправьте её клиенту — ответы появятся здесь.") +
        "</p>") +
    '<p class="note" style="margin-top:12px">' +
    a("Оценка — ориентир, а не диагноз. Важные жалобы обсудите с клиентом лично.") +
    " " +
    a("Анкета составлена по образцу опросников самочувствия спортсменов (Hooper 1995, McLean 2010).") +
    "</p>"
  );
}
/* the user's own wellbeing check (main screen «Для себе» → tile «Оцінка стану»): same 10 questions, stored locally in "mwell" */
let MWL = null;
async function MWg() {
  if (MWL) return MWL;
  const t = await nt.get(["mwell"]);
  MWL || (MWL = zt(t.mwell, []));
  return (Array.isArray(MWL) || (MWL = []), MWL);
}
function MWs() {
  nt.set("mwell", JSON.stringify(MWL));
}
function WMiss() {
  const A_ = o._wa || [],
    m = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !A_[i]);
  if (!m.length) return !1;
  o._wmiss = 1;
  m.forEach(i => {
    const q = w("#wq" + i);
    q && q.classList.add("miss");
  });
  const q = w("#wq" + m[0]);
  return (q && q.scrollIntoView({ block: "center", behavior: "smooth" }), tt(a("Отметьте все 10 пунктов")), k("warn"), !0);
}
function MWv() {
  const L = (MWL || []).slice().sort((x, z) => (x.d < z.d ? 1 : -1)),
    r = L[0];
  return (
    '<h3 style="margin:0 0 4px">' +
    a("Оценка состояния") +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
    a(
      "10 вопросов о сне, восстановлении, суставах, пульсе, питании и стрессе. Отвечайте раз в 1–2 недели — Million покажет динамику и подскажет, что изменить.",
    ) +
    '</p><button class="btn primary wide" data-a="mwgo">✍️ ' +
    a(r ? "Пройти снова" : "Пройти оценку") +
    "</button>" +
    (r && LK()
      ? '<div class="kbnote" style="margin:14px 0 0"><p style="margin:0 0 10px">🔒 ' +
        a("Ваши ответы от ") +
        E(r.d) +
        a(" сохранены. Результат, динамика и подсказки доступны по подписке.") +
        '</p><button class="btn primary wide" data-a="tiers">' +
        a("Выбрать тариф") +
        "</button></div>"
      : r
        ? (L.length >= 2
            ? '<div class="gcard" style="margin-top:14px"><div class="gh"><span class="gt">❤️ ' +
              a("Динамика состояния") +
              '</span></div><div class="chart">' +
              WChart(L) +
              "</div></div>"
            : "") +
          '<div style="margin-top:14px">' +
          WRes(r, L[1], 1) +
          "</div>" +
          (L.length > 1
            ? '<h2 style="margin-top:18px">' +
              a("Предыдущие ответы") +
              '</h2><div class="rows">' +
              L.slice(1, 12)
                .map(x => {
                  const v = WIx(x.a);
                  return '<div class="row"><span>' + E(x.d) + '</span><span class="num wlv ' + WCl(v) + '">' + WF1(v) + "/10</span></div>";
                })
                .join("") +
              "</div>"
            : "")
        : '<p class="muted" style="margin-top:14px">' + a("Вы ещё не проходили оценку. Это займёт 2 минуты.") + "</p>") +
    '<p class="note" style="margin-top:12px">' +
    a("Оценка — ориентир, а не диагноз. При боли, перебоях пульса или долгой слабости обратитесь к врачу.") +
    " " +
    a("Анкета составлена по образцу опросников самочувствия спортсменов (Hooper 1995, McLean 2010).") +
    "</p>"
  );
}
const wgo = () => {
  try {
    return JSON.parse(localStorage.getItem("tb_wreq") || "null");
  } catch {
    return null;
  }
};
function WForm(me) {
  const r = wgo() || {},
    A_ = o._wa || [];
  return (
    (me
      ? '<div class="eyebrow">❤️ ' +
        a("Оценка состояния") +
        '</div><h3 style="margin:4px 0 6px">' +
        a("Оцените своё состояние за последнее время") +
        '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
        a("По шкале от 1 до 10 — отметьте цифру в каждом пункте. Это займёт 2 минуты.") +
        "</p>"
      : '<div class="eyebrow">📩 ' +
        a("Запрос от тренера") +
        (r.c ? " · " + y(r.c) : "") +
        '</div><h3 style="margin:4px 0 6px">' +
        a("Привет! Оцени, пожалуйста, своё состояние за последнее время") +
        '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
        a("По шкале от 1 до 10 — просто отметь цифру в каждом пункте. Это займёт 2 минуты.") +
        "</p>") +
    WQ.map(
      (q, i) =>
        '<div class="wq' +
        (o._wmiss && !A_[i] ? " miss" : "") +
        '" id="wq' +
        i +
        '"><b>' +
        (i + 1) +
        ". " +
        a(q[1]) +
        "</b><small>" +
        a(q[2]) +
        '</small><div class="wsc">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
          .map(v => '<button data-a="wpick" data-x="' + i + ":" + v + '" aria-pressed="' + (A_[i] === v) + '">' + v + "</button>")
          .join("") +
        "</div></div>",
    ).join("") +
    (me
      ? '<button class="btn primary wide" style="margin-top:14px" data-a="mwsave">📊 ' + a("Узнать результат") + "</button>"
      : '<button class="btn primary wide" style="margin-top:14px" data-a="wsend">📤 ' + a("Отправить тренеру") + "</button>") +
    '<button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Позже") +
    "</button>"
  );
}
async function WRQ0(t, e) {
  let n = null;
  try {
    n = await Hn(t.slice(1));
  } catch {}
  if (!n || typeof n != "object") {
    H(
      "<h3>" +
        a("Не удалось открыть анкету") +
        '</h3><p class="muted">' +
        a("Ссылка повреждена. Попросите отправить её ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Понятно") +
        "</button>",
      "err",
    );
    return;
  }
  try {
    (localStorage.setItem(
      "tb_wreq",
      JSON.stringify({
        n: Y(n.n, 30),
        c: Y(n.c, 30),
        u: Y(n.u, 40).replace(/[^A-Za-z0-9_]/g, ""),
        t: Date.now(),
        ci: CiV0(n.ci) ? n.ci : void 0,
      }),
    ),
      CcAdd(n.ci, n.c, n.u));
  } catch {}
  ((o.seen = [e, ...o.seen].slice(0, 30)), nt.set("seen", JSON.stringify(o.seen)), (o._wa = []), (o._wmiss = 0), H(WForm(), "wform"));
}
function WOk(n) {
  if (!n || typeof n != "object" || !Array.isArray(n.a) || n.a.length !== 10 || !n.a.every(v => Number.isInteger(v) && v >= 1 && v <= 10))
    return null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(n.d) ? n.d : mt();
  return { d, a: n.a.slice() };
}
function KCf(nm, un, ci) {
  const L = je(),
    k = CiFi(ci);
  if (k && L.some(l => I(l, k.n))) return k.n;
  return (
    L.find(l => I(l, nm || "")) ||
    (un &&
      L.find(l => {
        const v = Ve(l);
        return v && v.toLowerCase() === String(un).replace(/^@/, "").toLowerCase();
      })) ||
    (() => {
      const c = CiOn && CiC(nm);
      return (c && L.find(l => I(l, c.n))) || "";
    })()
  );
}
function KCl(id, known, edit) {
  return known
    ? '<div class="kclw" data-k="' +
        id +
        '"><div class="kclrow"><span class="clav">' +
        y(us(known)) +
        hs(Ve(known)) +
        '</span><div style="min-width:0;flex:1"><div class="eyebrow">' +
        a("Клиент") +
        "</div><b>" +
        y(known) +
        '</b></div><button class="link" data-a="kcledit" data-x="' +
        id +
        '">' +
        a("Другой клиент") +
        '</button></div><input type="hidden" id="' +
        id +
        '" value="' +
        y(known) +
        '"><template>' +
        edit +
        "</template></div>"
    : edit;
}
function WRecv() {
  const r = o._recvW,
    s = je(),
    kn = KCf(r.c, r.un, r.ci),
    i = kn || r.c || "";
  return (
    "<h3>" +
    a("Оценка состояния от клиента") +
    '</h3><div style="margin-top:10px">' +
    WRes(r, null) +
    "</div>" +
    KCl(
      "wwname",
      kn,
      '<label style="display:block;margin-top:14px"><span class="flabel">' +
        a("Имя клиента") +
        '</span><input class="field" id="wwname" maxlength="30" value="' +
        y(i) +
        '" style="font:600 16px var(--body)"></label>' +
        (s.length
          ? '<div class="addpills" style="margin-top:8px">' +
            s.map(l => '<button data-a="wwpick" data-x="' + y(l) + '">' + Ma + y(l) + "</button>").join("") +
            "</div>"
          : ""),
    ) +
    '<button class="btn primary wide" style="margin-top:14px" data-a="wacc">' +
    a("Сохранить оценку клиента") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Не сейчас") +
    "</button>"
  );
}
function OwnL(u) {
  try {
    const me = ha().toLowerCase();
    if (
      !me ||
      String(u || "")
        .replace(/^@/, "")
        .toLowerCase() !== me
    )
      return !1;
  } catch {
    return !1;
  }
  H(
    "<h3>" +
      a("Это ваша ссылка") +
      '</h3><p class="muted">' +
      a("Отправьте её своему тренеру — у себя её сохранить нельзя.") +
      '</p><button class="btn wide" data-a="close">' +
      a("Закрыть") +
      "</button>",
    "err",
  );
  return !0;
}
async function E1(t, e) {
  let n = null;
  try {
    n = await Hn(t.slice(1));
  } catch {}
  const r = WOk(n);
  if (!r) {
    H(
      "<h3>" +
        a("Не удалось открыть анкету") +
        '</h3><p class="muted">' +
        a("Ссылка повреждена. Попросите отправить её ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Понятно") +
        "</button>",
      "err",
    );
    return;
  }
  if (OwnL(n.un)) return;
  (await WLg(), (o._recvW = { d: r.d, a: r.a, h: e, c: Y(n.c, 30), un: ga(n.un), ci: CiInU(n.ci) }), H(WRecv(), "wrecv"));
}
function H0() {
  const t = go() || {};
  return (
    "<h3>✅ " +
    a("Замеры сохранены") +
    '</h3><p class="muted" style="margin:6px 0 14px">' +
    a("Отправьте их тренеру — откроется выбор чата в Telegram, выберите чат с тренером") +
    (t.c ? " <b>" + y(t.c) + "</b>" : "") +
    (t.u ? " (@" + y(t.u) + ")" : "") +
    '.</p><button class="btn primary wide" data-a="msend">📤 ' +
    a("Отправить тренеру") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Позже") +
    "</button>"
  );
}
