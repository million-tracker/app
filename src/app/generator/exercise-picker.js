function OvB(t) {
  const c = OvC(t);
  if (!c) return "";
  const O = (o.gen.ovr || {})[t];
  o._ov = { s: c.s, r: c.r };
  const st = (f, v, l) =>
    '<div><span class="flabel">' +
    l +
    '</span><div class="ovb" style="display:flex;align-items:center;justify-content:space-between;gap:4px;background:var(--card);border-radius:12px;padding:4px"><button class="btn" style="min-width:36px;padding:8px 0" data-a="govst" data-x="' +
    f +
    ':-1">−</button><b id="ov_' +
    f +
    '" style="font-size:17px">' +
    v +
    '</b><button class="btn" style="min-width:36px;padding:8px 0" data-a="govst" data-x="' +
    f +
    ':1">+</button></div></div>';
  return (
    '<div class="pct" style="margin:0 0 12px;gap:8px"><b class="glbl" style="margin:0">' +
    a("Подходы, повторы и вес") +
    '</b><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;align-items:end">' +
    st("s", c.s, a("подх.")) +
    st("r", c.r, a("Повторы")) +
    '<label><span class="flabel">' +
    a("Вес, кг") +
    '</span><input class="field" id="ov_w" inputmode="decimal" value="' +
    (c.w > 0 ? Nt(c.w) : "") +
    '"></label></div><span class="muted" style="font-size:12.5px">' +
    a("Вес первой недели — дальше он растёт по программе.") +
    '</span><button class="btn primary wide" data-a="govsave">' +
    a("Сохранить изменения") +
    "</button>" +
    (O ? '<button class="btn wide" data-a="govreset">↩️ ' + a("Как предложил Million") + "</button>" : "") +
    "</div>"
  );
}
function ih(t) {
  const e = (o.gen.swap || {})[t] || t,
    n = Oe(t);
  return (
    "<h3>" +
    a("Выбрать упражнение") +
    '</h3><p class="muted" style="margin:0 0 10px">' +
    a("Сейчас: ") +
    '<b style="color:var(--fg)">' +
    y(e) +
    "</b>" +
    (n && n !== "other" ? " · " + ua(n) : "") +
    "</p>" +
    PvT(o.ex.indexOf(e), GWho()) +
    OvB(t) +
    '<input class="field" id="gsq" maxlength="40" autocomplete="off" placeholder="' +
    a("Найти любое упражнение…") +
    '"><span class="glbl" style="margin-top:12px;display:block" id="gslbl">' +
    a("Подходящие замены") +
    '</span><div class="stack" id="gsl" style="gap:6px;margin-top:6px">' +
    Oc("") +
    '</div><span class="glbl" style="margin-top:14px;display:block">' +
    a("Своё упражнение") +
    '</span><div class="bcm" style="display:grid"><input class="field" id="gsown" maxlength="80" placeholder="' +
    a("Например: Жим в тренажёре Hammer") +
    '"><button class="btn primary" data-a="gswown">' +
    a("Выбрать") +
    "</button></div>" +
    (e !== t ? '<button class="btn wide" style="margin-top:12px" data-a="gswback">↩️ ' + a("Вернуть: ") + y(t) + "</button>" : "") +
    '<button class="btn wide" style="margin-top:10px" data-a="gswcancel">' +
    a("Назад к программе") +
    "</button>"
  );
}
function yl(t) {
  const e = o._gsw;
  if (!e) return;
  t = Y(t, 80);
  const n = o.gen;
  ((n.swap = n.swap || {}),
    !t || t === e ? delete n.swap[e] : (n.swap[e] = t),
    n.ovr && delete n.ovr[e],
    (o._gsw = null),
    k("ok"),
    H(on(), "gen"));
  const s = w(".panel");
  s && o._gy != null && (s.scrollTop = o._gy);
}
const lo =
  '<svg class="mlg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#15171C" style="stroke:var(--accent)" stroke-width="3"/><path d="M33 52V22h9.5l7.5 12.5L57.5 22H67v30h-8.6V36.5l-6.3 10.2h-4.2l-6.3-10.2V52z" fill="#fff"/><g style="fill:var(--accent)"><rect x="8" y="64.8" width="20" height="4.4" rx="1.6"/><rect x="72" y="64.8" width="20" height="4.4" rx="1.6"/><path d="M27 55.5h6.5L73 78.5h-6.5z"/><rect x="26" y="55" width="6" height="24" rx="1.8"/><rect x="68" y="55" width="6" height="24" rx="1.8"/><rect x="19.5" y="58.5" width="5.2" height="17" rx="1.8"/><rect x="75.3" y="58.5" width="5.2" height="17" rx="1.8"/><rect x="14" y="61.5" width="4.4" height="11" rx="1.8"/><rect x="81.6" y="61.5" width="4.4" height="11" rx="1.8"/></g></svg>';
function wl(t) {
  try {
    AutoW(t);
  } catch (e) {
    ErB(e);
  }
  return wl0(t);
}
function wl0(t) {
  const e = t.mode === "man" ? "man" : "auto";
  return o.home === "coach"
    ? '<div class="seg two gmode">' +
        [
          ["auto", lo + a("Million составит")],
          ["man", "✍️ " + a("Составлю сам")],
        ]
          .map(([s, i]) => '<button data-a="gmode" data-x="' + s + '" aria-pressed="' + (e === s) + '"><b>' + i + "</b></button>")
          .join("") +
        '</div><p class="muted" style="font-size:13px;margin:-6px 2px 0">' +
        a(
          e === "man"
            ? String(t.who || "").trim()
              ? "Вы сами выбираете упражнения, подходы, веса и отдых для каждого дня клиента."
              : "Вы сами выбираете упражнения, подходы, веса и отдых для каждого дня — для себя или для клиента."
            : "Million подберёт сплит под уровень, а упражнения, подходы и веса — под цель и здоровье. Любое упражнение потом можно заменить.",
        ) +
        "</p>"
    : '<div class="seg two gmode">' +
        [
          ["auto", lo + a("Million составит")],
          ["man", "✍️ " + a("Составлю сам")],
        ]
          .map(([s, i]) => '<button data-a="gmode" data-x="' + s + '" aria-pressed="' + (e === s) + '"><b>' + i + "</b></button>")
          .join("") +
        '</div><p class="muted" style="font-size:13px;margin:-6px 2px 0">' +
        a(
          e === "man"
            ? "Вы сами выбираете упражнения, подходы и повторы для каждого дня."
            : "Million подберёт сплит под уровень, а упражнения, подходы и веса — под цель и здоровье. Любое упражнение потом можно заменить.",
        ) +
        "</p>";
}
function Yo(t) {
  let e = o.ex.findIndex(n => n.toLowerCase() === String(t).toLowerCase());
  return (e < 0 && (o.ex.push(t), (e = o.ex.length - 1), He()), e);
}
function Ms(t) {
  return (
    Array.isArray(t.pi) || (t.pi = (t.it || []).map(e => ({ x: Yo(e.n), s: Array.from({ length: e.s || 3 }, () => [0, e.r || 10]) }))),
    delete t.it,
    t.pi
  );
}
function lh(t) {
  const e = t.s.filter(i => !i[2]),
    n = t.s.length - e.length,
    s = e[0] || t.s[0] || [0, 0];
  return (
    t.s.length +
    " " +
    a("подх.") +
    (n ? " (" + n + " " + a("разм.") + ")" : "") +
    " · " +
    (s[0] > 0 ? Nt(s[0]) + " " + Z() + " × " + s[1] : s[1] + " " + a("повт.")) +
    (t.src && t.src.d && s[0] > 0 ? '<span class="wsrc">' + a("вес с тренировки ") + E(t.src.d) + "</span>" : "") +
    (t.c ? " · " + y(t.c).slice(0, 40) : "")
  );
}
function Je(t) {
  Array.isArray(t.man) || (t.man = []);
  const e = Math.max(1, +t.msl || +t.days || 3);
  for (; t.man.length < e;) t.man.push({ n: "", pi: [] });
  return (t.man.length > e && (t.man = t.man.slice(0, e)), t.man);
}
const jc = {
    U: ["Верх тела", "Верх тіла", "Upper body"],
    L: ["Низ тела", "Низ тіла", "Lower body"],
    F: ["Всё тело", "Усе тіло", "Full body"],
    P: ["Грудь·Плечи·Трицепс", "Груди·Плечі·Трицепс", "Push"],
    Pl: ["Спина·Бицепс", "Спина·Біцепс", "Pull"],
    Lg: ["Ноги", "Ноги", "Legs"],
    C: ["Грудь", "Груди", "Chest"],
    B: ["Спина", "Спина", "Back"],
    S: ["Плечи", "Плечі", "Shoulders"],
    A: ["Руки", "Руки", "Arms"],
    G: ["Ягодицы", "Сідниці", "Glutes"],
    Ab: ["Пресс и кардио", "Прес і кардіо", "Core & cardio"],
    CT: ["Грудь·Трицепс", "Груди·Трицепс", "Chest·Triceps"],
    BB: ["Спина·Бицепс", "Спина·Біцепс", "Back·Biceps"],
    LS: ["Ноги·Плечи", "Ноги·Плечі", "Legs·Shoulders"],
    GH: ["Ягодицы·Задняя бедра", "Сідниці·Задня стегна", "Glutes·Hamstrings"],
  },
  Pc = {
    2: [
      ["U", "L"],
      ["F", "F"],
      ["G", "U"],
    ],
    3: [
      ["P", "Pl", "Lg"],
      ["F", "F", "F"],
      ["Lg", "U", "G"],
      ["CT", "BB", "LS"],
    ],
    4: [
      ["U", "L", "U", "L"],
      ["CT", "BB", "Lg", "S"],
      ["G", "U", "Lg", "U"],
      ["P", "Pl", "Lg", "F"],
    ],
    5: [
      ["C", "B", "Lg", "S", "A"],
      ["P", "Pl", "Lg", "U", "L"],
      ["G", "U", "G", "U", "G"],
    ],
    6: [
      ["P", "Pl", "Lg", "P", "Pl", "Lg"],
      ["U", "L", "U", "L", "U", "L"],
      ["C", "B", "Lg", "S", "A", "G"],
    ],
    7: [
      ["C", "B", "Lg", "S", "A", "G", "Ab"],
      ["P", "Pl", "Lg", "P", "Pl", "Lg", "F"],
      ["U", "L", "U", "L", "U", "L", "F"],
    ],
    8: [
      ["U", "L", "U", "L", "U", "L", "U", "L"],
      ["P", "Pl", "Lg", "P", "Pl", "Lg", "U", "L"],
      ["G", "U", "Lg", "U", "G", "U", "Lg", "U"],
    ],
    9: [
      ["P", "Pl", "Lg", "P", "Pl", "Lg", "P", "Pl", "Lg"],
      ["CT", "BB", "LS", "CT", "BB", "LS", "CT", "BB", "LS"],
      ["C", "B", "Lg", "S", "A", "G", "U", "L", "F"],
    ],
    10: [
      ["U", "L", "U", "L", "U", "L", "U", "L", "U", "L"],
      ["C", "B", "Lg", "S", "A", "C", "B", "Lg", "S", "A"],
      ["P", "Pl", "Lg", "P", "Pl", "Lg", "P", "Pl", "Lg", "F"],
    ],
  },
  Fc = () => (Q === "uk" ? 1 : Q === "en" ? 2 : 0);
function rh(t) {
  const e = Fc(),
    n = {},
    s = {};
  return (
    t.forEach(i => (s[i] = (s[i] || 0) + 1)),
    t.map(i => ((n[i] = (n[i] || 0) + 1), jc[i][e] + (s[i] > 1 ? " " + "ABCDE"[n[i] - 1] : "")))
  );
}
function ch(t) {
  const e = Fc();
  let n = t.length;
  for (let s = 1; s < t.length; s++)
    if (t.length % s === 0 && t.every((i, l) => i === t[l % s])) {
      n = s;
      break;
    }
  return (
    t
      .slice(0, n)
      .map(s => jc[s][e])
      .join(" / ") + (n < t.length ? " ×" + t.length / n : "")
  );
}
function dh(t) {
  const e = bn[Q] ?? 0,
    n = t.msp || "my",
    s = n && n !== "my" && _n(n),
    i = +t.msl || 0,
    SF = !0;
  let l =
    '<div class="pct" style="gap:10px">' +
    (SF ? "" : '<span class="glbl" style="margin:0">' + a("Сплит") + "</span>") +
    '<div class="cdchips">' +
    (SF ? [] : Go)
      .map(c => '<button data-a="gmsp" data-x="' + c[0] + '" aria-pressed="' + (n === c[0]) + '">' + y(c[1 + e]) + "</button>")
      .join("") +
    '<button data-a="gmsp" data-x="my" aria-pressed="' +
    (n === "my") +
    '">✏️ ' +
    a("Мой сплит") +
    "</button></div>";
  const r = Je(t);
  return (
    (l +=
      '<span class="muted" style="font-size:13px;line-height:1.45">' +
      (n
        ? (s ? '<b style="color:var(--fg)">' + y(s[1 + e]) + "</b>: " + y(s[5 + e]) + "<br>" : "") +
          a("По кругу: ") +
          (() => {
            const c = Ss(t);
            if (!c) return r.map((d, u) => y(d.n || a("Тренировка") + " " + (u + 1))).join(" → ");
            let p = 0;
            return (
              c
                .map(d =>
                  d === "_r"
                    ? '<b style="color:var(--muted)">' + a("отдых") + "</b>"
                    : (u => y(u.n || a("Тренировка") + " " + p))(r[p++ % r.length]),
                )
                .join(" → ") +
              "<br>🔄 " +
              a("Плавающий микроцикл: ") +
              c.length +
              " " +
              a("дн. на круг, без привязки к дням недели.")
            );
          })() +
          (!Ss(t) && r.length !== t.days ? "<br>" + a("тренировок в неделю: ") + t.days + a(" — сплит продолжается по кругу") : "")
        : a("Каждый тренировочный день недели — своя тренировка.")) +
      "</span></div>"),
    l
  );
}
function Ss(t) {
  if (t.mode === "man") {
    if (t.msp !== "my" || t.sch !== "cyc") return null;
    const L = Je(t).length,
      r = Array.isArray(t.mra) ? t.mra : [],
      q2 = [];
    for (let i = 0; i < L; i++) {
      q2.push("T");
      for (let j = 0; j < (+r[i] || 0); j++) q2.push("_r");
    }
    return q2;
  }
  const e = t.msp && t.msp !== "my" && _n(t.msp);
  if (e && e[4].includes("_r")) return e[4];
  if (t.msp === "my" && +t.mrest > 0 && +t.msl > 0) {
    const n = +t.mrest,
      s = [];
    for (let i = 0; i < +t.msl; i++) (s.push("T"), (i + 1) % n === 0 && s.push("_r"));
    return (s[s.length - 1] !== "_r" && s.push("_r"), s);
  }
  return null;
}
function Rc(t) {
  if (t.msp || t.msl) return;
  const e = Hc(t),
    n = _n(e);
  if (!n) return;
  const s = bn[Q] ?? 0,
    i = n[4].filter(r => r !== "_r");
  ((t.msp = e),
    (t.msl = i.length),
    Je(t).forEach((r, c) => {
      r.n || (r.n = Ua[i[c]][0][s]);
    }));
}
function vl(t, e) {
  const n = e ? null : String(t.who || "").trim(),
    s = e ? "@me" : n;
  if (!e && !n) return;
  const i = ml(n);
  if (t.based && (e ? t.based === "@me" : I(t.based, n)) && t.bsig === BSg(i)) return;
  if (!i) {
    t.based && ((t.man = []), (t.msp = ""), (t.msl = 0), (t.mrest = 0), delete t.based, Rc(t));
    return;
  }
  ((t.msp = "my"),
    (t.msl = i.tpl.length),
    (t.mrest = 0),
    (t.man = i.tpl.map(l => ({
      n: Y(String(l.name || "").replace(/^(Тиж\.|Нед\.|Wk) \d+ · /, ""), 40),
      pi: JSON.parse(JSON.stringify(l.items)),
    }))),
    i.wd.length && ((t.wd = i.wd), (t.days = i.wd.length)),
    (t.based = s),
    (t.bsig = BSg(i)),
    ln());
}
function BSg(i) {
  return i && i.tpl ? i.tpl.map(b => b.id + ":" + (b.name || "") + ":" + JSON.stringify(b.items)).join("|") : "";
}
function ph(t, e) {
  const n = e
    ? "c:" +
      String(t.who || "")
        .trim()
        .toLowerCase()
    : "@me";
  if (t.manWho == null) {
    if (!e || (t.based && String(t.based).trim().toLowerCase() === n.slice(2)) || n === "c:") {
      t.manWho = n;
      return;
    }
    t.manWho = "?";
  }
  if (t.manWho === n) return;
  const s = Array.isArray(t.man) && t.man.some(i => (i.pi && i.pi.length) || (i.it && i.it.length));
  if (t.manWho === "c:" && n !== "c:" && n !== "@me") {
    t.manWho = n;
    return;
  }
  n !== "c:" && ((t.man = []), (t.msp = ""), (t.msl = 0), (t.mrest = 0), delete t.based, (t.manWho = n), s && ln());
}
function uh(t, e) {
  const n = o.home === "coach" && Se(),
    s = (n && o._gsec) || "";
  (n && t.who == null && (t.who = ""), ph(t, n), n ? vl(t) : vl(t, !0), Rc(t));
  t.msp !== "my" && ((t.msl = Je(t).length || +t.msl || 2), (t.msp = "my"), (t.mrest = 0));
  t.wd.length && (t.days = t.wd.length);
  const i = Je(t);
  let l =
    "<h3>" +
    a("Программа тренировок") +
    "</h3>" +
    '<div class="stack" style="gap:14px;margin-top:14px">' +
    (s === "p" ? "" : wl(t)) +
    GMB(t, e) +
    (n ? "" : Ga(t, !0, !0)) +
    (n && io(t) ? "<div>" + (s === "p" ? _c(t) : Wo(t) + (s ? "" : Ga(t, !0))) + "</div>" : "") +
    (n && !io(t)
      ? '<div><b class="glbl">' +
        a("Имя клиента") +
        "</b>" +
        (t.who != null
          ? '<input class="field" id="gwho" maxlength="30" value="' +
            y(t.who) +
            '" placeholder="' +
            a("Имя клиента") +
            '" style="font:500 16px var(--body)">' +
            (je().length
              ? '<div class="addpills" style="margin-top:8px">' +
                je()
                  .map(r => '<button data-a="gwhopick" data-x="' + y(r) + '">' + Ma + y(r) + "</button>")
                  .join("") +
                "</div>"
              : "") +
            Ga(t, !0)
          : "") +
        "</div>"
      : "") +
    (s === "p"
      ? ""
      : GSw(t, 1) +
        '<div><b class="glbl">' +
        a("Длительность") +
        "</b>" +
        e("gweeks", t.weeks, [
          [1, a("1 нед.")],
          [4, a("4 нед.")],
          [6, a("6 нед.")],
          [8, a("8 нед.")],
        ]) +
        "</div>" +
        dh(t)) +
    "</div>";
  return s === "s"
    ? l +
        (!Ss(t) && t.wd.length !== t.days
          ? '<div class="err" style="margin-top:10px">' + a("Выберите столько дней, сколько тренировок в неделю: ") + t.days + "</div>"
          : '<button class="btn primary wide" style="margin-top:16px" data-a="gsecp">' +
            a("Сохранить сплит → составить программу") +
            "</button>") +
        '<button class="btn wide" style="margin-top:8px" data-a="ghub">' +
        a("Назад") +
        "</button>"
    : (s !== "p" &&
        !Ss(t) &&
        t.wd.length !== t.days &&
        (l += '<div class="err" style="margin-top:10px">' + a("Выберите столько дней, сколько тренировок в неделю: ") + t.days + "</div>"),
      (l +=
        (i.length > 1 || i.some(r => Ms(r).length > 1)
          ? '<p class="muted gmdh" style="font-size:12.5px;margin:14px 2px -6px;line-height:1.4">↕ ' +
            a("Порядок меняется так: зажмите тренировку или упражнение на 1,3 секунды и перетащите.") +
            "</p>"
          : "") +
        (i.length > 1
          ? '<div class="hseg gmseg"><button data-a="gmfold" data-x="0" aria-pressed="' +
            !GF() +
            '">' +
            a("Детально") +
            '</button><button data-a="gmfold" data-x="1" aria-pressed="' +
            GF() +
            '">' +
            a("Коротко") +
            "</button></div>"
          : "") +
        '<div class="stack' +
        (GF() ? " gmfold" : "") +
        '" style="gap:12px;margin-top:16px">' +
        i
          .map((r, c) => {
            const p = Ms(r);
            return (
              '<div class="plan gmday"><div class="eyebrow" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span>' +
              (t.msl
                ? a("Тренировка") + " " + (c + 1) + " / " + i.length
                : a("День") + " " + (c + 1) + (t.wd[c] != null ? " · " + le[t.wd[c]] : "")) +
              "</span>" +
              '</div><input class="field" id="gmn_' +
              c +
              '" maxlength="60" value="' +
              y(r.n || "") +
              '" placeholder="' +
              a("Название, например: Ноги и ягодицы") +
              '" style="font:700 16px var(--body)">' +
              (() => {
                const SM = bc.filter(mg => MgL(p).includes(mg) || (Array.isArray(r.mg) && r.mg.includes(mg))),
                  mo = !!(o._gmmgO && o._gmmgO[c]) || !SM.length;
                return (
                  '<button class="gmmgT" data-a="gmmgT" data-x="' +
                  c +
                  '" aria-expanded="' +
                  mo +
                  '"><span>🎯 ' +
                  a("Мышцы") +
                  ": <b>" +
                  (SM.length ? SM.map(mg => y(Cn[mg][0][bn[Q] ?? 0])).join(", ") : a("не выбраны")) +
                  "</b></span><i>" +
                  a(mo ? "Свернуть" : "Изменить") +
                  (mo ? " ▴" : " ▾") +
                  "</i></button>" +
                  (mo
                    ? '<div class="cdchips gmmg">' +
                      bc
                        .map(
                          mg =>
                            '<button data-a="gmmg" data-x="' +
                            c +
                            ":" +
                            mg +
                            '"' +
                            (MgL(p).includes(mg) ? ' class="mgl"' : "") +
                            ' aria-pressed="' +
                            (Array.isArray(r.mg) && r.mg.includes(mg)) +
                            '">' +
                            y(Cn[mg][0][bn[Q] ?? 0]) +
                            "</button>",
                        )
                        .join("") +
                      "</div>"
                    : "")
                );
              })() +
              (p.length
                ? '<ol class="gmlist">' +
                  p
                    .map((d, u) => {
                      return (
                        '<li><button class="gmrow" data-a="gmed" data-x="' +
                        c +
                        ":" +
                        u +
                        '"><b>' +
                        (u + 1) +
                        ". " +
                        y(o.ex[d.x] || "?") +
                        "</b><small>" +
                        lh(d) +
                        "</small>" +
                        PvT(d.x, t.who && o.home === "coach" ? String(t.who).trim() : "") +
                        "</button>" +
                        "</li>"
                      );
                    })
                    .join("") +
                  "</ol>"
                : '<p class="muted" style="font-size:13px;margin:8px 2px 0">' + a("Добавьте упражнения на этот день.") + "</p>") +
              '<div class="gmbtns"><button class="addex" data-a="gmadd" data-x="' +
              c +
              '">+ ' +
              a("Упражнение") +
              "</button>" +
              (p.length ? '<button class="btn" data-a="gmed" data-x="' + c + '">✎ ' + a("Подходы и веса") + "</button>" : "") +
              "</div>" +
              (t.msp === "my" && i.length > 1
                ? '<button class="link gmdd' +
                  (o._gmdc === c ? " on" : "") +
                  '" data-a="gmday" data-x="-' +
                  c +
                  '">' +
                  a(o._gmdc === c ? "Точно удалить тренировку?" : "Удалить тренировку") +
                  "</button>"
                : "") +
              "</div>" +
              (Ss(t) ? GmR(t, c) : "")
            );
          })
          .join("") +
        "</div>" +
        (t.msp === "my"
          ? '<div class="mybtns" style="margin-top:12px' +
            (Ss(t) ? "" : ";grid-template-columns:1fr") +
            '">' +
            (i.length < 12 ? '<button class="addex" data-a="gmday" data-x="+">+ ' + a("Тренировка") + "</button>" : "") +
            (Ss(t) && Ss(t).length < 12 ? '<button class="addex" data-a="gmrst">😴 ' + a("День отдыха") + "</button>" : "") +
            "</div>"
          : "") +
        GcalM(t) +
        '<p class="muted gmhint" style="font-size:13px;margin:10px 2px 0">' +
        a("Нажмите на упражнение — откроется редактор как в плане тренировки: подходы, веса, повторы, разминка, отдых и комментарии.") +
        '</p><button class="btn primary wide" style="margin-top:14px" data-a="gman"' +
        (o.home === "coach" && Se() && String(t.who || "").trim()
          ? ' data-x="send">' + a("Добавить и отправить")
          : ">" + a("Добавить в календарь")) +
        " · " +
        TrN(GmS(t).length) +
        '</button><div class="err" id="gmerr"></div>' +
        (n
          ? ""
          : '<p class="gmfoot">🩺 ' +
            a("Не является медицинской рекомендацией.") +
            ' <button class="link" data-a="coaches">' +
            a("Найти тренера") +
            " →</button></p>")),
      l);
}
function Dc(t) {
  t = String(t || "")
    .trim()
    .toLowerCase();
  const e0 = Vo(),
    mg = (o.gen && o._gma != null && (Je(o.gen)[o._gma] || {}).mg) || [],
    e = mg.length ? e0.filter(s => mg.includes(Oe(s))).concat(e0.filter(s => !mg.includes(Oe(s)))) : e0,
    n = (t ? ExQ(e, t) : e).slice(0, 40);
  return (
    (o._gmal = n),
    n
      .map(
        (s, i) =>
          '<button class="fres' +
          ((o._gmsel || []).includes(s) ? " on" : "") +
          '" data-a="gmpick" data-x="' +
          i +
          '"><span>' +
          ((o._gmsel || []).includes(s) ? "✓ " : "") +
          y(s) +
          "</span><small>" +
          (Oe(s) && Oe(s) !== "other" ? ua(Oe(s)) : "") +
          "</small></button>",
      )
      .join("") || '<p class="muted" style="margin:4px 2px">' + a("Ничего не найдено — впишите своё упражнение ниже.") + "</p>"
  );
}
function hh() {
  return (
    "<h3>" +
    a("Добавить упражнение") +
    " · " +
    a("День") +
    " " +
    (o._gma + 1) +
    '</h3><input class="field" id="gmq" maxlength="40" autocomplete="off" placeholder="' +
    a("Найти упражнение: присед, жим, тяга…") +
    '"><div class="stack" id="gml" style="gap:6px;margin-top:10px">' +
    Dc("") +
    '</div><div style="position:sticky;bottom:10px;z-index:3;margin-top:10px"><button class="btn primary wide" id="gmaddn" data-a="gmaddn" hidden></button></div><span class="glbl" style="margin-top:14px;display:block">' +
    a("Своё упражнение") +
    '</span><div class="bcm" style="display:grid"><input class="field" id="gmown" maxlength="80" placeholder="' +
    a("Например: Жим в тренажёре Hammer") +
    '"><button class="btn primary" data-a="gmown">' +
    a("Выбрать") +
    '</button></div><button class="btn wide" style="margin-top:12px" data-a="gmback">' +
    a("Назад к программе") +
    "</button>"
  );
}
function Bc() {
  const d = o._gma;
  ((o._gma = null), (o._gmsel = []), H(on(), "gen"));
  const t = w(".panel");
  if (!t) return;
  o._gy != null && (t.scrollTop = o._gy);
  const f = () => {
    const b = d != null && w('[data-a="gmadd"][data-x="' + d + '"]');
    if (!b) return;
    const r = b.getBoundingClientRect(),
      p = t.getBoundingClientRect();
    t.scrollTop += r.bottom - p.top - p.height * 0.7;
  };
  f();
  requestAnimationFrame(f);
}
function NcL(L) {
  const e = o.gen,
    n = Je(e)[o._gma];
  if (!n) return;
  const s = Ms(n);
  let c = 0;
  for (let t of L) {
    t = Y(t, 80);
    if (!t) continue;
    if (s.length >= 15) {
      tt(a("До 15 упражнений в дне"));
      break;
    }
    const xi = Yo(t),
      cm = e.who != null,
      wh = String(e.who || "").trim(),
      h = cm && !wh ? null : HWs(wh, xi),
      bw = !h && !cm && BwS(e, xi);
    (s.push(
      h
        ? { x: xi, s: h.s, src: { d: h.d }, aw: 1 }
        : bw
          ? { x: xi, s: bw, aw: 1, bwd: 1 }
          : cm && !wh
            ? {
                x: xi,
                s: [
                  [0, 10],
                  [0, 10],
                  [0, 10],
                ],
              }
            : {
                x: xi,
                s: [
                  [0, 10],
                  [0, 10],
                  [0, 10],
                ],
                aw: 1,
              },
    ),
      c++);
  }
  (c && (k("ok"), ln()), Bc());
}
function GmS2() {
  const S = o._gmsel || [],
    L = o._gmal || [];
  document.querySelectorAll('#gml [data-a="gmpick"]').forEach(b => {
    const s = L[+b.dataset.x],
      on = S.includes(s);
    b.classList.toggle("on", on);
    const sp = b.querySelector("span");
    sp && (sp.textContent = (on ? "✓ " : "") + s);
  });
  const B = w("#gmaddn");
  B && ((B.hidden = !S.length), (B.textContent = a("Добавить (N)").replace("N", S.length)));
}
function ln() {
  const t = o.gen;
  try {
    const e = JSON.parse(localStorage.getItem("tb_gen") || "{}");
    ((e.mode = t.mode),
      (e.man = t.man),
      (e.sch = t.sch || ""),
      (e.mra = t.mra || null),
      (e.based = t.based || ""),
      (e.bsig = t.bsig || ""),
      (e.manWho = t.manWho == null ? null : t.manWho),
      (e.msl = t.msl || 0),
      (e.msp = t.msp || ""),
      (e.mrest = t.mrest || 0),
      localStorage.setItem("tb_gen", JSON.stringify(e)));
  } catch {}
}
const gh = {
  gsetT() {
    const X = w(".gset");
    if (!X) return;
    o._gsoM = o._gsoM || {};
    const m = X.dataset.m,
      op = o._gsoM[m] === 1 ? 0 : 1;
    o._gsoM[m] = op;
    k("light");
    X.classList.toggle("open", !!op);
    X.firstElementChild.setAttribute("aria-expanded", String(!!op));
  },
  gcurT() {
    const C = w(".gcur.gcurc");
    if (!C) return;
    o._gcuro = o._gcuro === 1 ? 0 : 1;
    k("light");
    C.classList.toggle("gcurcl", o._gcuro !== 1);
  },
  gcalT() {
    const M = w(".mancal");
    if (!M) return;
    o._gcalo = o._gcalo === 1 ? 0 : 1;
    k("light");
    M.classList.toggle("calcl", o._gcalo !== 1);
    const b = M.querySelector(".gcal-h");
    b && b.setAttribute("aria-expanded", String(o._gcalo === 1));
  },
  gmsl(t) {
    Pt();
    const e = o.gen;
    ((e.msl = +t || 0), (e.msp = e.msl ? "my" : ""), Je(e), ln(), ae());
  },
  gmmg(t) {
    {
      const s = w(".panel");
      o._gmy = s ? s.scrollTop : 0;
    }
    Pt();
    const e = o.gen;
    if (!e) return;
    const [n, s] = String(t).split(":"),
      i = Je(e)[+n];
    if (!i || !Cn[s]) return;
    const AU = MgL(Ms(i));
    if (AU.includes(s)) {
      k("light");
      tt("«" + Cn[s][0][bn[Q] ?? 0] + "» " + a("уже есть в упражнениях — чтобы снять, уберите упражнение"));
      return;
    }
    Array.isArray(i.mg) || (i.mg = []);
    i.mgm = 1;
    const l = i.mg.indexOf(s);
    l >= 0 ? i.mg.splice(l, 1) : i.mg.push(s);
    i.mg = bc.filter(c => i.mg.includes(c));
    i.mgx = i.mg.filter(c => !AU.includes(c));
    const r = i.mg.map(c => Cn[c][0][bn[Q] ?? 0]).join(" · ");
    (!i.n || i.n === i._an || AuN(i.n)) && ((i.n = r), (i._an = r));
    (k("light"), ln(), H(on(), "gen"));
    const c = w(".panel");
    c && o._gmy != null && (c.scrollTop = o._gmy);
  },
  gmday(t) {
    {
      const s = w(".panel");
      o._gmy = s ? s.scrollTop : 0;
    }
    Pt();
    const e = o.gen;
    if (!e) return;
    const n = Je(e);
    if (t === "+") {
      if (n.length >= 12) return;
      e.msl = n.length + 1;
    } else {
      const s = +String(t).slice(1);
      if (n.length <= 1 || !n[s]) return;
      if (o._gmdc !== s) {
        ((o._gmdc = s), k("light"), H(on(), "gen"));
        const q = w(".panel");
        q && (q.scrollTop = o._gmy);
        return;
      }
      ((o._gmdc = null), (o._gmmgO = null));
      (n.splice(s, 1), Array.isArray(e.mra) && e.mra.splice(s, 1), (e.msl = n.length));
    }
    (Je(e), k(), ln(), H(on(), "gen"));
    const i = w(".panel");
    i && o._gmy != null && (i.scrollTop = o._gmy + (t === "+" ? 120 : 0));
  },
  gmrst() {
    Pt();
    const e = o.gen;
    if (!e) return;
    const n = Je(e),
      S = Ss(e);
    if (!S || S.length >= 12) return;
    Array.isArray(e.mra) || (e.mra = []);
    const L = n.length - 1;
    ((e.mra[L] = (+e.mra[L] || 0) + 1), k("light"), ln(), ae());
  },
  gmrd(t) {
    Pt();
    const e = o.gen;
    if (!e || !Array.isArray(e.mra)) return;
    const c = +t;
    (e.mra[c] > 0 && (e.mra[c]--, k("light"), ln()), ae());
  },
  gmrest(t) {
    {
      const s = w(".panel");
      o._gmy = s ? s.scrollTop : 0;
    }
    Pt();
    const e = o.gen;
    ((e.mrest = +t || 0), k(), ln(), H(on(), "gen"));
    const n = w(".panel");
    n && o._gmy != null && (n.scrollTop = o._gmy);
  },
  gmsp(t) {
    {
      const i = w(".panel");
      o._gmy = i ? i.scrollTop : 0;
    }
    Pt();
    const e = o.gen,
      n = bn[Q] ?? 0;
    if (t)
      if (t === "my") ((e.msp = "my"), e.msl || (e.msl = Math.max(2, Math.min(10, +e.days || 3))));
      else {
        const i = _n(t);
        if (!i) return;
        e.msp = t;
        const l = i[4].filter(c => c !== "_r");
        ((e.msl = l.length),
          Je(e).forEach((c, p) => {
            c.n = Ua[l[p]][0][n];
          }));
      }
    else return;
    (Je(e), k(), ln(), H(on(), "gen"));
    const s = w(".panel");
    s && o._gmy != null && (s.scrollTop = o._gmy);
  },
  gmvar(t) {
    Pt();
    const e = o.gen,
      n = +e.msl;
    if (!n) return;
    const s = Je(e);
    if (t === "own") e.mvar = "own";
    else {
      const i = (Pc[n] || [])[+t];
      if (!i) return;
      e.mvar = +t;
      const l = rh(i);
      s.forEach((r, c) => {
        r.n = l[c];
        const p = w("#gmn_" + c);
        p && (p.value = l[c]);
      });
    }
    (k(), ln(), ae());
  },
  gmode(t) {
    (Pt(), (o.gen.mode = t === "man" ? "man" : "auto"), ln(), ae());
  },
  gmadd(t) {
    Pt();
    const e = w(".panel");
    ((o._gy = e ? e.scrollTop : 0), (o._gma = +t), (o._gmsel = []), H(hh(), "gmadd"));
  },
  gmpick(t) {
    const e = (o._gmal || [])[+t];
    if (!e) return;
    const S = (o._gmsel = o._gmsel || []),
      i = S.indexOf(e);
    i >= 0 ? S.splice(i, 1) : S.push(e);
    (k("light"), GmS2());
  },
  gmaddn() {
    NcL(o._gmsel || []);
  },
  gmown() {
    const t = Y((w("#gmown") || {}).value, 80);
    if (!t) {
      const e = w("#gmown");
      e && e.focus();
      return;
    }
    Pa(t, "#gmown", "gmown") && NcL((o._gmsel || []).concat([t]));
  },
  gmback() {
    (o._gmsel || []).length ? NcL(o._gmsel) : Bc();
  },
  gmdel(t) {
    Pt();
    const [e, n] = t.split(":").map(Number),
      s = Je(o.gen)[e];
    (s && Ms(s).splice(n, 1), ln(), ae());
  },
  gmed(t) {
    Pt();
    const j = /:/.test(String(t)) ? +String(t).split(":")[1] : null;
    t = +String(t).split(":")[0];
    const e = o.gen,
      n = Je(e)[t];
    if (!n) return;
    const s = w(".panel");
    ((o._gy = s ? s.scrollTop : 0),
      (o.pe = { _tpl: t, date: mt(), name: n.n || "", items: JSON.parse(JSON.stringify(Ms(n))) }),
      o.home === "coach" && e.who != null && (o.pe._hw = String(e.who).trim()),
      (o.confirm = null),
      H(Un(), "plan"));
    j != null && GmJ(j);
  },
  ptplback() {
    ((o.pe = null), H(on(), "gen"));
    const t = w(".panel");
    t && o._gy != null && (t.scrollTop = o._gy);
  },
  gwhopick(t) {
    const e = w("#gwho");
    (e && (e.value = t), Pt(), (o.gen.who = t), ae());
  },
  gcuropen(t) {
    (Pt(), W(), A(), jo(t));
  },
  gcurbase() {
    Pt();
    const t = o.gen,
      e = String(t.who || "").trim();
    if (!e) return;
    const n = q(new Date()),
      s = o.plans.filter(d => I(d.who, e) && !d.done && d.date >= n).sort((d, u) => (d.date < u.date ? -1 : 1));
    if (!s.length) return;
    const i = s.filter(d => d.date < q(dt(z(s[0].date), 7))).slice(0, 10);
    ((t.msp = "my"),
      (t.msl = i.length),
      (t.mrest = 0),
      (t.man = i.map(d => ({ n: Y(d.name || "", 60), pi: JSON.parse(JSON.stringify(d.items)), sp: d.id }))),
      (t.manWho = "c:" + e.toLowerCase()));
    const l = [...new Set(i.map(d => (z(d.date).getDay() + 6) % 7))].sort((d, u) => d - u);
    (l.length && ((t.wd = l), (t.days = l.length)),
      ln(),
      k("ok"),
      tt(a("Тренировки клиента взяты за основу — измените и сохраните программу")));
    const r = w(".panel"),
      c = r ? r.scrollTop : 0;
    H(on(), "gen");
    const p = w(".panel");
    p && (p.scrollTop = c);
  },
  gman(x) {
    o._gsnd = x === "send";
    Pt();
    const t = o.gen,
      e = Je(t),
      n = w("#gmerr"),
      s = o.home === "coach" && Se(),
      i = s && t.who != null ? CLn(Y(t.who, 30)) : null;
    if (s && t.who != null && !i) {
      n && (n.textContent = a("Укажите имя клиента."));
      const m = w("#gwho");
      m && (m.focus(), (m.style.borderColor = "var(--danger,#FF5B47)"));
      return;
    }
    const l = Ss(t);
    t.wd.length && (t.days = t.wd.length);
    if (!l && t.wd.length !== t.days) {
      n && (n.textContent = a("Выберите столько дней, сколько тренировок в неделю: ") + t.days);
      return;
    }
    const r = e.findIndex(m => !Ms(m).length);
    if (r >= 0) {
      n && (n.textContent = a("Добавьте упражнения в день ") + (r + 1) + ".");
      const m = document.querySelectorAll(".gmday")[r];
      m && m.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    e.forEach((_, di) => GPr(di, null, null, 1));
    const c = (() => {
        const m = new Date();
        m.setHours(0, 0, 0, 0);
        const f = (m.getDay() + 6) % 7;
        return dt(m, f === 0 ? 0 : 7 - f);
      })(),
      p = "g" + Date.now().toString(36);
    let d = 0,
      u = 0,
      U = 0,
      OLD = [],
      OLS = [];
    const h = [];
    if (1) GmS(t).forEach(z => h.push({ wk: z.wk, di: z.di, dd: z.d }));
    else if (l) {
      let m = 0;
      for (let f = 0; f < t.weeks * 7; f++) l[f % l.length] !== "_r" && h.push({ wk: Math.floor(f / 7), di: m++ % e.length, off: f });
    } else {
      let m = 0;
      for (let f = 0; f < t.weeks; f++) t.wd.forEach((b, v) => h.push({ wk: f, di: t.msl ? m++ % e.length : v, off: f * 7 + b }));
    }
    ((OLD = o.plans.filter(
      N =>
        N.gen &&
        N.gen !== p &&
        !N.done &&
        N.st !== "done" &&
        N.date >= mt() &&
        (i ? I(N.who, i) : !N.who) &&
        !(o.act && o.act.pid === N.id),
    )),
      OLD.length && (o.plans = o.plans.filter(N => !OLD.includes(N))),
      (OLS = OLD.filter(N => N.who && LkA(N).length)),
      PDC(i, OLS));
    /* 16.12 owner: a repeated save keeps the coach's manual moves while the weekdays stay the same (gk = natural date | days) */ const SG =
        "|" + JSON.stringify([(t.wd || []).slice().sort(), l ? l.join(",") : "", t.msl ? 1 : 0]),
      KM = new Map();
    let KN = 0;
    for (const N of OLD) typeof N.gk === "string" && N.gk.endsWith(SG) && N.date >= mt() && !KM.has(N.gk) && KM.set(N.gk, N.date);
    (h.forEach(({ wk: m, di: f, off: b, dd: D }) => {
      const v = e[f],
        x0 = q(D || dt(c, b)),
        GK = x0 + SG,
        x = KM.get(GK) || x0;
      x !== x0 && KN++;
      const M = JSON.parse(JSON.stringify(Ms(v))),
        _ = t.weeks < 2 ? "" : (Q === "en" ? "Wk " : Q === "uk" ? "Тиж. " : "Нед. ") + (m + 1) + " · ",
        ex = o.plans.filter(N => N.date === x && (i ? N.who === i : !N.who));
      if (!i && x <= mt() && o.hist.some(w => q(w.s) === x)) {
        u++;
        return;
      }
      if (ex.length) {
        const WP = /^(Тиж\.|Нед\.|Wk) \d+ · /,
          nk = z =>
            String(z || "")
              .replace(WP, "")
              .trim()
              .toLowerCase(),
          xk = L =>
            (L || [])
              .map(e =>
                String(o.ex[e.x] || "")
                  .trim()
                  .toLowerCase(),
              )
              .join("|"),
          N =
            ex.find(z => z.gen && z.gen !== p && !z.done) ||
            (i
              ? ex.find(z => z.gen !== p && !z.done && z.st !== "done" && ((nk(z.name) === nk(v.n || "") && v.n) || xk(z.items) === xk(M)))
              : null);
        if (N) {
          ((N.items = M),
            (N.name = _ + (v.n || a("День") + " " + (f + 1))),
            (N.gen = p),
            (N.gd = f),
            (N.gk = GK),
            N.sent && (N.chg = Date.now()),
            U++);
        } else u++;
        return;
      }
      const j = {
        id: "p" + Date.now().toString(36) + d,
        date: x,
        name: _ + (v.n || a("День") + " " + (f + 1)),
        items: M,
        gen: p,
        gd: f,
        gk: GK,
      };
      (i && (j.who = i), o.plans.push(j), d++);
    }),
      He(),
      o.plans.sort((m, f) => (m.date < f.date ? -1 : 1)),
      jt(),
      OLS.length && PDel(OLS, 1),
      JPdel(OLD.filter(N => N.who && !OLS.includes(N))),
      KN
        ? tt(a("Сохранены ваши переносы: ") + KN)
        : OLD.length &&
          tt(a("Удалено будущих тренировок прошлой программы: ") + OLD.length + (OLS.length ? " (" + a("у клиента тоже") + ")" : "")),
      k("ok"),
      H(
        "<h3>" +
          a("Программа готова") +
          '</h3><p class="muted" style="margin:8px 0 0">' +
          a("Добавлено тренировок: ") +
          d +
          (U ? ". " + a("Обновлено: ") + U : "") +
          (KN ? ". " + a("Сохранены ваши переносы: ") + KN : "") +
          (OLD.length
            ? ". " + a("Удалено будущих тренировок прошлой программы: ") + OLD.length + (OLS.length ? " (" + a("у клиента тоже") + ")" : "")
            : "") +
          (u ? a(". Пропущено дней с планом, составленным вручную или уже выполненным: ") + u : "") +
          ".</p>" +
          (i
            ? '<p class="muted" style="margin:8px 0 0">' +
              a("Планы для клиента «") +
              y(i) +
              a("» — на главном экране во вкладке «Для тренера». Каждую тренировку можно отправить клиенту ссылкой.") +
              '</p><button class="btn primary wide" style="margin-top:16px" data-a="gcuropen" data-x="' +
              y(i) +
              '">📤 ' +
              a("Отправить клиенту") +
              '</button><button class="btn wide" style="margin-top:8px" data-a="gclient">' +
              a("К планам клиента") +
              "</button>"
            : RmB() + '<button class="btn primary wide" style="margin-top:16px" data-a="gcal">' + a("Открыть календарь") + "</button>") +
          '<button class="btn wide" style="margin-top:8px" data-a="close">' +
          a("Закрыть") +
          "</button>",
        "gendone",
      ),
      A(),
      (() => {
        try {
          const W = t.who != null ? String(t.who).trim() : null;
          t.based = W || "@me";
          t.bsig = BSg(ml(W || null));
          ln();
        } catch {}
      })(),
      o._gsnd && i && ((o._gsnd = !1), GSP(i, p)));
  },
};
function Ic(t) {
  const e = o._asw;
  if (e == null) return "";
  t = String(t || "")
    .trim()
    .toLowerCase();
  const n = o.ex[e],
    s = new Set(((o.act && o.act.order) || []).map(l => o.ex[l])),
    i = (t ? ExQ(Vo(), t) : Lc(n)).filter(l => l !== n && !s.has(l)).slice(0, 30);
  return (
    (o._aswl = i),
    i
      .map(
        (l, r) =>
          '<button class="fres" data-a="aswto" data-x="' +
          r +
          '"><span>' +
          y(l) +
          "</span>" +
          (Nn(o.ex.indexOf(l)) ? "<small>" + a("было в истории") + "</small>" : "") +
          "</button>",
      )
      .join("") || '<p class="muted" style="margin:4px 2px">' + a("Ничего не найдено — впишите своё упражнение ниже.") + "</p>"
  );
}
function mh(t) {
  const e = o.act,
    n = e.sets.filter(i => i[0] === t).length,
    s = Oe(o.ex[t]);
  return (
    "<h3>" +
    a("Заменить упражнение") +
    '</h3><p class="muted" style="margin:0 0 10px">' +
    a("Сейчас: ") +
    '<b style="color:var(--fg)">' +
    y(o.ex[t]) +
    "</b>" +
    (s && s !== "other" ? " · " + ua(s) : "") +
    "</p>" +
    (n
      ? '<p class="muted" style="font-size:13px;margin:0 0 10px">' +
        a("Сделанные подходы останутся у этого упражнения, а оставшиеся по плану перейдут к новому.") +
        "</p>"
      : '<p class="muted" style="font-size:13px;margin:0 0 10px">' +
        a("Подходы и повторы по плану перейдут к новому упражнению.") +
        "</p>") +
    '<input class="field" id="asq" maxlength="40" autocomplete="off" placeholder="' +
    a("Найти любое упражнение…") +
    '"><span class="glbl" style="margin-top:12px;display:block" id="aslbl">' +
    a("Подходящие замены") +
    '</span><div class="stack" id="asl" style="gap:6px;margin-top:6px">' +
    Ic("") +
    '</div><span class="glbl" style="margin-top:14px;display:block">' +
    a("Своё упражнение") +
    '</span><div class="bcm" style="display:grid"><input class="field" id="asown" maxlength="80" placeholder="' +
    a("Например: Жим в тренажёре Hammer") +
    '"><button class="btn primary" data-a="aswown">' +
    a("Выбрать") +
    '</button></div><button class="btn wide" style="margin-top:12px" data-a="close">' +
    a("Отмена") +
    "</button>"
  );
}
function $c(t) {
  const e = o.act,
    n = o._asw;
  if (((t = Y(t, 80)), !e || n == null || !t)) return;
  const s = Yo(t);
  if (s === n) return;
  const i = e.sets.filter(m => m[0] === n).length,
    l = e.plan ? e.plan.find(m => m.x === n) : null,
    r = (e.order || []).indexOf(n),
    c = m =>
      m.map(f => {
        const b = f.slice();
        return ((b[0] = 0), b.length > 3 && (b[3] = ""), b);
      }),
    J = ds(e),
    jn = J.indexOf(n);
  if (!i) (r >= 0 && (e.order[r] = s), jn >= 0 && (J[jn] = s), l && ((l.x = s), (l.s = c(l.s))));
  else if (
    (r >= 0 ? e.order.splice(r + 1, 0, s) : (e.order = e.order || []).push(s),
    (jn >= 0 || (r >= 0 && J.includes(e.order[r + 2]))) && !J.includes(s) && (J.push(s), ((e.rj = e.rj || {})[s] = n)),
    l)
  ) {
    const m = l.s.slice(i);
    ((l.s = l.s.slice(0, i)), e.plan.splice(e.plan.indexOf(l) + 1, 0, { x: s, s: c(m.length ? m : [[0, 10]]) }));
  }
  delete o.draft[s];
  const p = Nn(s),
    d = e.plan && e.plan.find(m => m.x === s),
    u = d && d.s[0],
    h = pn(s);
  (u && ((h.r = u[1]), (h.wu = u[2] || 0), (h.w = e.from || !p ? 0 : p[1])),
    (o._asw = null),
    (e.sw = e.sw || []).push([o.ex[n] || "?", t]),
    (o.openEx = s),
    It(),
    k("ok"),
    W(),
    A(),
    tt(a("Заменено: ") + t),
    setTimeout(() => Ja(document.querySelector(".ex.open")), 40));
}
const fh = {
    aswap(t) {
      ((o._asw = +t), H(mh(+t), "aswap"));
    },
    aswto(t) {
      const e = (o._aswl || [])[+t];
      e && $c(e);
    },
    aswown() {
      const t = Y((w("#asown") || {}).value, 80);
      if (!t) {
        const e = w("#asown");
        e && e.focus();
        return;
      }
      Pa(t, "#asown", "aswown") && $c(t);
    },
  },
  xl = "tb_sh",
  As = () => {
    try {
      return JSON.parse(localStorage.getItem(xl) || "null");
    } catch {
      return null;
    }
  },
  kl = t => {
    try {
      t ? localStorage.setItem(xl, JSON.stringify(t)) : localStorage.removeItem(xl);
    } catch {}
  };
