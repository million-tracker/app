function FEs() {
  const f = o._fedit;
  if (!f) return 0;
  const n = Ko(),
    g = x => [0, 1, 2, 3, 4, 5, 6, 7].map(i => (i ? +x[i] || 0 : String(x[i] || ""))).join("|");
  if (g(n) === g(f.old)) return 0;
  G.fsave(f.mi + ":" + f.ii);
  return o._fedit ? 2 : 1;
}
window.__kbDone = t => {
  Jt === "food" && o._fedit && t && t.closest && t.closest("#sheet") && W();
};
function MSc(t, h) {
  const g = t && t.t && +t.t.k;
  if (!g || !t.d) return 0;
  let c = 0;
  t.d.forEach(d => {
    const k = ea(d || []).k;
    if (!(k > 0) || Math.abs(k / g - 1) <= h) return;
    const f = g / k;
    ((d || []).forEach(m =>
      (m.i || []).forEach(it => {
        if (it[6] && it[7]) {
          ((it[6] = Math.max(0.5, Math.round(it[6] * f * 2) / 2)), (it[1] = it[6] * it[7]));
        } else it[1] = it[2] > 500 ? Math.max(3, Math.round(it[1] * f)) : Math.max(5, Math.round((it[1] * f) / 5) * 5);
      }),
    ),
      c++);
  });
  return c;
}
function MCal(e) {
  FCin();
  const C = e.who != null,
    t = o.fcal,
    s = mt(),
    T = z(s),
    cur = C || (t.y === T.getFullYear() && t.m === T.getMonth()),
    w0 = dt(T, -((T.getDay() + 6) % 7)),
    wa = q(w0),
    wb = q(dt(w0, 6)),
    sd = t.sel && (z(t.sel).getDay() + 6) % 7 === o.mday ? t.sel : q(dt(w0, o.mday)),
    full = !C && (t.full || !cur),
    g = e.t || null,
    e0 = C ? new Date(T.getFullYear(), T.getMonth(), 1) : new Date(t.y, t.m, 1),
    n0 = dt(e0, -((e0.getDay() + 6) % 7));
  let r = e0.toLocaleDateString(ia, { month: "long", year: "numeric" });
  r = r.charAt(0).toUpperCase() + r.slice(1);
  let p =
    '<div class="week fcal mcal"><div class="week-head"><button data-a="fcm" data-x="-1" aria-label="' +
    a("Предыдущий месяц") +
    '"' +
    (C ? " disabled" : "") +
    ">‹</button><div><b>" +
    r +
    "</b><small>" +
    (cur ? a("Этот месяц") : '<span data-a="fcm" data-x="0" style="color:var(--accent);cursor:pointer">' + a("К сегодня") + "</span>") +
    '</small></div><button data-a="fcm" data-x="1" aria-label="' +
    a("Следующий месяц") +
    '"' +
    (cur ? " disabled" : "") +
    '>›</button></div><div class="mgrid">' +
    le.map(m => '<span class="wh">' + m + "</span>").join("");
  const N = full ? 42 : 7,
    S0 = full ? n0 : w0;
  for (let m = 0; m < N; m++) {
    const f = dt(S0, m);
    if (full && m >= 35 && f.getMonth() !== t.m) break;
    const b = q(f),
      v = !full || f.getMonth() === t.m,
      x = !C && o.eatT && o.eatT[b],
      M = (x && x.g) || g,
      W = b >= wa && b <= wb,
      pk = !(x && x.k > 0) && W && (C || b >= s) ? ea(e.d[(f.getDay() + 6) % 7] || []).k : 0;
    p +=
      '<button class="mday' +
      (v ? "" : " out") +
      (b === s ? " today" : "") +
      (b === sd ? " sel" : "") +
      Su(x, M) +
      '" data-a="mcd" data-x="' +
      b +
      '" aria-pressed="' +
      (b === sd) +
      '"' +
      ((C || b > s) && !W ? " disabled" : "") +
      ">" +
      f.getDate() +
      '<span class="fck' +
      (pk ? " fcp" : "") +
      '">' +
      (x && x.k > 0 ? et(x.k) : pk ? et(pk) : "") +
      "</span></button>";
  }
  p +=
    "</div>" +
    (cur && !C
      ? '<button class="fctog" data-a="fctog">' + (t.full ? "▲ " + a("Свернуть до недели") : "▼ " + a("Показать весь месяц")) + "</button>"
      : "") +
    "" +
    (C
      ? ""
      : '<div class="mleg"><span><i style="background:#3DBE7A"></i>' +
        a("в норме ±10%") +
        '</span><span><i style="background:var(--accent)"></i>' +
        a("меньше нормы") +
        '</span><span><i style="background:#FF6B6B"></i>' +
        a("больше нормы") +
        "</span></div>") +
    "</div>";
  if (sd < s && !C && !(e.d[o.mday] || []).some(m => m.i.length)) {
    const x = o.eatT && o.eatT[sd],
      f = z(sd);
    p +=
      '<p class="muted mcalx" style="margin:-4px 2px 12px;font-size:13.5px">' +
      Ee[(f.getDay() + 6) % 7] +
      ", " +
      f.getDate() +
      " " +
      Mn[f.getMonth()] +
      ": " +
      (x && x.k > 0
        ? a("съедено ") +
          "<b>" +
          et(x.k) +
          "</b> " +
          a("ккал") +
          " · " +
          a("Б") +
          " " +
          pt(x.p || 0) +
          " · " +
          a("Ж") +
          " " +
          pt(x.f || 0) +
          " · " +
          a("У") +
          " " +
          pt(x.c || 0)
        : a("В этот день нет меню и продуктов.")) +
      "</p>";
  }
  return p;
}
function FCr() {
  const t = w("#sheet");
  t && !t.hidden && Jt === "fcal" ? H(Io(), "fcal") : A();
}
function FCin() {
  if (!o.fcal) {
    const t = new Date();
    o.fcal = { y: t.getFullYear(), m: t.getMonth(), sel: mt() };
  }
  const k0 = o.fcal.y + "-" + o.fcal.m;
  o._fck !== k0 &&
    ((o._fck = k0),
    rc()
      .then(() => {
        o.tab === "food" && A();
      })
      .catch(() => {}));
  return (
    '<div class="fcin">' +
    Io()
      .replace("<h3>", '<h2 style="margin:22px 0 0">')
      .replace("</h3>", "</h2>")
      .replace(/<button class="btn wide" style="margin-top:8px" data-a="close">[^<]*<\/button>$/, "") +
    "</div>"
  );
}
function GFT(e, C) {
  const r = (e && e.t) || {},
    b = !!e && [0, 1, 2, 3, 4, 5, 6].some(x => ea(e.d[x] || []).k > 0);
  return (
    '<div class="qmenu qgrid">' +
    [
      [C ? "mpkbju" : "fkbju", Rt.c_pie, a("Рассчитать КБЖУ"), +r.k ? et(r.k) + " " + a("ккал") : a("не задано")],
      [C ? "cmenu" : "fmenu", Rt.food, a("Составить меню"), b ? a("составлено") : +r.k ? a("составить") : a("сначала КБЖУ")],
    ]
      .map(
        ([q, n, tt, sb]) =>
          '<button class="qbtn" data-a="' +
          q +
          '" data-x="' +
          y(o._cln || "") +
          '"><span class="qi">' +
          n +
          "</span><span><b>" +
          tt +
          "</b><small>" +
          sb +
          "</small></span></button>",
      )
      .join("") +
    "</div>" +
    (e
      ? ""
      : '<p class="muted" style="margin:12px 2px 0">' +
        a("Приёмы пищи на каждый день недели: продукты, граммы, калории, белки, жиры и углеводы. Итог за день считается сам.") +
        '</p><button class="btn wide" style="margin-top:10px" data-a="mpcreate">' +
        a("Составить план вручную") +
        "</button>")
  );
}
function FNW() {
  return o.tab === "food" && o.msel === "me" && o.fsec !== "menu";
}
function FHQ() {
  return (
    '<button class="hq hqv' +
    (qn ? " hqon" : "") +
    '" data-a="help" data-x="t:' +
    di() +
    '" aria-label="' +
    a("Подсказки") +
    '"><span class="hqsl">' +
    a("Подсказки") +
    '</span><b class="hqq">?</b></button>'
  );
}
function FHd(t) {
  return '<div class="fhd"><h2>' + t + "</h2>" + FHQ() + "</div>";
}
function MCk(e) {
  return e && e.who != null ? "c:" + (e.id || e.who) : "me";
}
function MCo(e) {
  try {
    const j = JSON.parse(localStorage.getItem("tb_mcol") || "{}")[MCk(e)];
    return Array.isArray(j) ? j : (e && e.who == null && o._mcd) || [];
  } catch {
    return [];
  }
}
function MCsw(e, n, l) {
  try {
    const j = JSON.parse(localStorage.getItem("tb_mcol") || "{}") || {},
      K = MCk(e),
      L = MCo(e);
    j[K] = L.map(x => (x === n ? l : x === l ? n : x));
    localStorage.setItem("tb_mcol", JSON.stringify(j));
  } catch {}
}
function Au() {
  const t = o.home !== "coach";
  t && o.msel !== "me" && (o.msel = "me");
  const e = Vt(),
    n = ta();
  const FN = FNW() && !!e && e.id === "me";
  let s = (FN ? "" : cs()) + (!t && o.msel !== "me" && e && e.who ? Ci(e.who, a("Питание"), "mpsel", "me") : "");
  let BOT = "",
    CAL = "",
    HT = "";
  if (!e) return (FNW() ? FHd(a("Питание")) : "") + s + GFT(null) + FCin();
  e.id === "me" && o.fsec !== "menu" && (s += CwB());
  const i = e.d[o.mday] || [],
    l = ea(i),
    r = e.t,
    c = No(e);
  if (e.id === "me" && o.fsec !== "menu") {
    if (![0, 1, 2, 3, 4, 5, 6].some(m => ea(e.d[m] || []).k > 0)) return (FN ? FHd(a("Питание")) + cs() : "") + s + GFT(e) + FCin();
  }
  e.id === "me" && o.fsec === "menu" && (s += '<button class="link fback" data-a="fsec" data-x="">‹ ' + a("Питание") + "</button>");
  if (e.who != null) {
    const b = [0, 1, 2, 3, 4, 5, 6].some(x => ea(e.d[x] || []).k > 0),
      rv =
        e.rv && !e.sent
          ? '<div class="kbnote" style="margin:12px 0"><p>📥 <b>' +
            a("Меню от клиента на проверку") +
            "</b> · " +
            R(e.rv) +
            "<br>" +
            a("Исправьте, что нужно, и отправьте назад кнопкой «Отправить план питания» — у клиента оно заменит его меню.") +
            "</p></div>"
          : "";
    s += GFT(e, 1);
    if (!b && o.fsec !== "menu") return s + rv;
    s +=
      '<button class="btn primary wide" style="margin:0 0 8px" data-a="mpsend">📤 ' +
      a("Отправить план питания") +
      "</button>" +
      (e.sent
        ? '<div class="note" style="margin:0 0 12px;text-align:center">✓ ' + a("Отправлено клиенту") + " " + R(e.sent) + "</div>"
        : "") +
      rv;
  } else
    e.from &&
      (s +=
        '<div class="why" style="margin-bottom:12px">' + a("План питания от тренера") + (e.from !== "-" ? " " + y(e.from) : "") + "</div>");
  (e.id === "me" &&
    o.home !== "coach" &&
    (BOT +=
      '<button class="mguidebtn" data-a="mpchk">📤 ' +
      a("Отправить меню тренеру на проверку") +
      " ›</button>" +
      (e.chk
        ? '<div class="note" style="margin:-6px 0 12px">✓ ' +
          a("Отправлено тренеру ") +
          R(e.chk) +
          " · " +
          a("Тренер проверит меню, исправит при необходимости и пришлёт назад.") +
          "</div>"
        : "")),
    lc(e) &&
      No(e) &&
      (s +=
        '<div class="cnote"><span style="flex:1">' +
        (lc(e).c
          ? a("Меню тренера заменило ваше меню. Ваше прежнее меню сохранено — его можно вернуть.")
          : a("Меню составлено заново. Предыдущее меню сохранено — его можно вернуть.")) +
        '</span><button class="btn" data-a="mpundo">↩ ' +
        a("Вернуть") +
        '</button><button class="sdel" data-a="mpkeep" aria-label="' +
        a("Оставить новое") +
        '">×</button></div>'),
    (s += FN
      ? ((CAL =
          '<div class="fmc' +
          (o.fcal && !o.fcal.full && o.fcal.y === z(mt()).getFullYear() && o.fcal.m === z(mt()).getMonth() ? " fmw" : "") +
          '">' +
          MCal(e) +
          "</div>"),
        "")
      : e.id === "me" || e.who != null
        ? MCal(e)
        : '<div class="days mdays">' +
          [0, 1, 2, 3, 4, 5, 6]
            .map(m => {
              const f = ea(e.d[m]).k;
              return (
                '<button class="day' +
                (f ? " has" : "") +
                (m === n ? " today" : "") +
                '" data-a="mday" data-x="' +
                m +
                '" aria-pressed="' +
                (o.mday === m) +
                '" aria-label="' +
                Ee[m] +
                '"><span class="wd">' +
                le[m] +
                '</span><span class="mk">' +
                (f ? et(f) + '<small class="kcu">' + a("ккал") + "</small>" : "") +
                "</span></button>"
              );
            })
            .join("") +
          "</div>"));
  let FH;
  const p = r && r.k ? Math.min(100, Math.round((100 * l.k) / r.k)) : 0;
  const D0 = e.who == null ? MDt() : null;
  HT =
    Ee[o.mday] +
    (D0 && D0 !== mt()
      ? " · " + z(D0).getDate() + " " + Mn[z(D0).getMonth()]
      : o.mday === n && !(e.who == null && o.fcal && o.fcal.sel && o.fcal.sel !== mt() && (z(o.fcal.sel).getDay() + 6) % 7 === o.mday)
        ? " · " + a("сегодня")
        : "");
  s =
    (FN ? FHd(HT) + FWk(e) : "") +
    s +
    (FN ? "" : "<h2>" + HT + "</h2>") +
    (FH = Fh(e, i, l, r)) +
    (FH
      ? ""
      : FN
        ? FBx(a("Меню на день"), l, { k: (r && +r.k) || 0, p: (r && +r.p) || 0, f: (r && +r.f) || 0, c: (r && +r.c) || 0 }, "", "")
        : '<div class="kcal"><div><span class="num">' +
          et(l.k) +
          "</span> " +
          a("ккал") +
          (r && r.k ? '<span class="muted"> / ' + et(r.k) + "</span>" : "") +
          "</div>" +
          "</div>" +
          (r && r.k ? '<div class="mbar big"><i style="width:' + p + '%"></i></div>' : "") +
          '<div class="tiles" style="margin-top:10px">' +
          Zi(a("белки, г"), l.p, r && r.p) +
          Zi(a("жиры, г"), l.f, r && r.f) +
          Zi(a("углеводы, г"), l.c, r && r.c) +
          "</div>") +
    (e.id === "me"
      ? !FN && o.fsec !== "menu" && [0, 1, 2, 3, 4, 5, 6].some(m => ea(e.d[m] || []).k > 0)
        ? '<div class="fgft">' + GFT(e) + "</div>"
        : ""
      : Dh(e)) +
    (FN && c
      ? '<div class="fadr">' +
        (D0 ? '<button class="fadb" data-a="fadd" data-x="99">+ ' + a("Вне меню") + "</button>" : "") +
        '<button class="fadb" data-a="mpaddmeal">+ ' +
        a("Приём") +
        "</button></div>"
      : "") +
    '<div class="stack' +
    (FN ? " tls" : "") +
    '" style="margin-top:' +
    (FN ? 10 : 14) +
    'px">';
  const d = D0,
    u = !!d,
    h = d ? Cl(d) : [],
    FX = d ? FXg(d) : null,
    RH = new Set();
  return (
    (() => {
      const L0 = FXm(e, o.mday, d);
      VgD(FX && FX.x.length ? L0.concat([{ i: FX.x }]) : L0);
    })(),
    (() => {
      const N = FXm(e, o.mday, d).length,
        Z = [];
      for (let q = 1; q < N; q++) Z.push(q);
      o._mcd = Z;
    })(),
    FXm(e, o.mday, d).forEach((m, f) => {
      const b = bs(m);
      const mc = MCo(e).includes(f);
      ((s +=
        '<article class="meal' +
        (FN ? " tlm" : "") +
        (mc ? " mcl" : "") +
        '">' +
        '<div class="meal-h"' +
        (FN ? ' data-a="mcol" data-x="' + f + '" onclick=""' : "") +
        ">" +
        "<h3>" +
        a("Приём") +
        " " +
        (f + 1) +
        (FX && FX.m[f] ? '<small class="fxtag">' + a("только этот день") + "</small>" : "") +
        "</h3>" +
        '<span class="mk2">' +
        et(b.k) +
        " " +
        a("ккал") +
        '<small class="mbju">' +
        a("Б") +
        " " +
        Math.round(b.p || 0) +
        " · " +
        a("Ж") +
        " " +
        Math.round(b.f || 0) +
        " · " +
        a("У") +
        " " +
        Math.round(b.c || 0) +
        "</small></span>" +
        (c && i.length > 1 && !FN ? '<span class="mmove">' + '<span class="dgh" aria-hidden="true">' + DGI + "</span>" + "</span>" : "") +
        ('<button class="mcol" data-a="mcol" data-x="' +
          f +
          '" aria-expanded="' +
          !mc +
          '" aria-label="' +
          a(mc ? "Развернуть приём" : "Свернуть приём") +
          '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>') +
        "</div>" +
        '<div class="msrow"' +
        (FN ? ' data-a="mcol" data-x="' + f + '" onclick=""' : "") +
        '><p class="msum">' +
        y(
          m.i
            .map(q => q[0])
            .filter(Boolean)
            .join(", "),
        ) +
        "</p>" +
        "</div>" +
        (FN
          ? '<div class="tlf"><span>' +
            a("Б") +
            " " +
            Math.round(b.p || 0) +
            " · " +
            a("Ж") +
            " " +
            Math.round(b.f || 0) +
            " · " +
            a("У") +
            " " +
            Math.round(b.c || 0) +
            "</span>" +
            (FX && FX.m[f] ? "<em>" + a("только этот день") + "</em>" : "") +
            (c && i.length > 1 ? '<span class="mmove"><span class="dgh" aria-hidden="true">' + DGI + "</span></span>" : "") +
            "</div>"
          : "")),
        (() => {
          const R = String(MrOk(m) ? m.r || "" : "")
            .replace(/([.!?])\s+/g, "$1\n")
            .split("\n")
            .filter(q => q && !RH.has(q));
          R.forEach(q => RH.add(q));
          (R.length && (s += '<p class="mhow">🍳 ' + y(R.join(" ")) + "</p>"), (s += StvM(e, m, RH)));
        })(),
        m.i.length
          ? (s +=
              '<ul class="fl">' +
              m.i
                .map((M, _) => {
                  const j = gn(M);
                  return (
                    "<li" +
                    (c ? ' class="fedit" data-a="fedit" data-x="' + f + ":" + _ + '"' : "") +
                    '><div style="min-width:0"><b>' +
                    y(M[0]) +
                    (c ? ' <span class="fpen">✎</span>' : "") +
                    "</b><small>" +
                    ic(M) +
                    VfM(M, j) +
                    '</small></div><span class="fk">' +
                    et(j.k) +
                    '<small class="kcu">' +
                    a("ккал") +
                    "</small></span>" +
                    "</li>"
                  );
                })
                .join("") +
              "</ul>")
          : (s += '<div class="pct-msg">' + a("Пока нет продуктов") + "</div>"),
        (s += FUr(f)),
        (s +=
          '<div class="meal-f">' +
          (c
            ? '<span class="msadd"><button class="sadd" data-a="fadd" data-x="' +
              f +
              '">+ ' +
              a("Продукт") +
              "</button>" +
              (m.i.length && !(u && d < mt())
                ? '<button class="sadd" data-a="mswap" data-x="' + f + '">⇄ ' + a("Заменить приём") + "</button>"
                : "") +
              "</span>"
            : "") +
          (c && !m.i.length ? '<button class="link" data-a="mpdelmeal" data-x="' + f + '">' + a("Убрать приём") + "</button>" : "") +
          "</div>" +
          (FN ? '<span class="tld"></span>' : "") +
          "</article>"));
    }),
    u &&
      c &&
      (FX.x.length
        ? (s +=
            '<article class="meal fxx"><div class="meal-h"><h3>' +
            a("Вне меню") +
            '</h3><span class="mk2">' +
            et(bs({ i: FX.x }).k) +
            " " +
            a("ккал") +
            '</span></div><ul class="fl">' +
            FX.x
              .map((M, _) => {
                const j = gn(M);
                return (
                  '<li class="fedit" data-a="fedit" data-x="99:' +
                  _ +
                  '"><div style="min-width:0"><b>' +
                  y(M[0]) +
                  ' <span class="fpen">✎</span></b><small>' +
                  ic(M) +
                  VfM(M, j) +
                  '</small></div><span class="fk">' +
                  et(j.k) +
                  '<small class="kcu">' +
                  a("ккал") +
                  '</small></span><button class="sdel" data-a="fdel" data-x="99:' +
                  _ +
                  '" aria-label="' +
                  a("Удалить продукт") +
                  '">×</button></li>'
                );
              })
              .join("") +
            "</ul>" +
            FUr(99) +
            '<div class="meal-f"><button class="sadd" data-a="fadd" data-x="99">+ ' +
            a("Продукт") +
            "</button></div></article>")
        : (s +=
            FUr(99) +
            (FH || FN ? "" : '<button class="sadd fxadd" data-a="fadd" data-x="99">+ ' + a("Добавить съеденное вне меню") + "</button>"))),
    c &&
      (s +=
        (FN ? "" : '<button class="addex solid" data-a="mpaddmeal">+ ' + a("Приём пищи") + "</button>") +
        '<div class="btnrow" style="margin:10px 0">' +
        (i.some(m => m.i.length) ? '<button class="btn" data-a="mpcopy">' + a("Копировать день") + "</button>" : "") +
        '<button class="btn" data-a="mpclear">' +
        (o.confirm === "mpclear" ? a("Нажмите ещё раз") : a("Очистить день")) +
        "</button>" +
        (e.who != null
          ? '<button class="btn" data-a="mpdel">' + (o.confirm === "mpdel" ? a("Нажмите ещё раз") : a("Удалить план")) + "</button>"
          : "") +
        "</div>"),
    (s +=
      "</div>" +
      Rh(i) +
      '<p class="note">' +
      a("Калорийность продуктов из списка приблизительная (на 100 г). Для точности сверяйтесь с упаковкой.") +
      "</p>" +
      (FN ? '<div class="fbot">' + cs() + CAL + '<div class="fgft">' + GFT(e) + "</div></div>" : "") +
      (e.id === "me" ? Dh(e) : "") +
      (BOT ? '<div style="margin-top:18px">' + BOT + "</div>" : "")),
    s
  );
}
const Eu =
    "черри cherry слабосоленый слабосолоний копченый копчений вяленый в'ялений сушеный сушений отварной филейная тушка тушка окорок шея ошийок лопатка вырезка вирізка корейка ребра ребрышки реберця пекинская пекінська айсберг романо мраморная мармурова цукини батончик протеиновый протеїновий гранола безглютеновый безглютеновий веганский веганський рисовая рисова гречневая гречана кукурузная кукурудзяна овсяная вівсяна филе філе fillet грудка грудки breast бедро стегно thigh голень гомілка drumstick крылья крила wings фарш ground mince печень печінка liver сердце серце heart язык язик tongue курица курка курятина chicken индейка індичка turkey говядина яловичина beef свинина pork телятина veal баранина lamb кролик rabbit утка качка duck гусь гуска goose рыба риба fish тилапия тилапія tilapia минтай hake хек треска тріска cod лосось salmon семга сьомга форель trout тунец тунець tuna скумбрия скумбрія mackerel сельдь оселедець herring горбуша горбуша сардина sardine креветки креветки shrimp prawns кальмар squid мидии мідії mussels краб crab икра ікра caviar судак щука карп carp дорадо сибас seabass пангасиус пангасіус камбала яйцо яйца яйце яйця egg eggs белок білок white желток жовток yolk омлет omelette молоко milk кефир кефір kefir йогурт yogurt yoghurt творог сир cottage cheese сыр сир cheese сметана sour cream сливки вершки cream масло олія oil butter ряженка ряжанка простокваша айран моцарелла mozzarella пармезан parmesan фета feta брынза бринза рикотта ricotta маскарпоне творожный сирковий плавленый плавлений скир skyr казеин казеїн casein протеин протеїн protein сывороточный сироватковий whey рис rice гречка buckwheat овсянка вівсянка oatmeal овсяные вівсяні oats хлопья пластівці flakes перловка пшено millet булгур bulgur киноа кіноа quinoa кускус couscous манка semolina крупа крупи макароны макарони pasta спагетти спагеті spaghetti лапша локшина noodles вермишель вермішель паста хлеб хліб bread батон багет baguette лаваш lavash тортилья tortilla лепешка коржик булка булочка bun тост toast сухари сухарі хлебцы хлібці crispbread цельнозерновой цільнозерновий wholegrain ржаной житній rye пшеничный пшеничний wheat мука борошно flour картофель картопля potato potatoes батат sweet пюре puree фри fries овощи овочі vegetables брокколи броколі broccoli капуста cabbage цветная цвітна cauliflower брюссельская брюссельська морковь морква carrot свекла свёкла буряк beet beetroot огурец огірок cucumber помидор помідор томат tomato перец перець pepper лук цибуля onion чеснок часник garlic кабачок кабачок zucchini баклажан eggplant тыква гарбуз pumpkin шпинат spinach салат lettuce salad руккола рукола arugula сельдерей селера celery спаржа asparagus фасоль квасоля beans горох горошок peas нут chickpeas чечевица сочевиця lentils кукуруза кукурудза corn грибы гриби mushrooms шампиньоны печериці редис редиска radish зелень укроп кріп dill петрушка parsley авокадо avocado оливки маслины olives фрукты фрукти fruit яблоко яблуко apple груша pear банан banana апельсин orange мандарин tangerine лимон lemon грейпфрут grapefruit киви ківі kiwi виноград grapes персик peach абрикос абрикоса apricot слива plum вишня cherry черешня клубника полуниця strawberry малина raspberry черника чорниця blueberry смородина currant ягоды ягоди berries арбуз кавун watermelon дыня диня melon ананас pineapple манго mango хурма persimmon гранат pomegranate инжир інжир fig финики фініки dates изюм родзинки raisins курага чернослив prunes орехи горіхи nuts миндаль мигдаль almonds грецкие волоські walnuts фундук hazelnuts арахис арахіс peanuts кешью кеш'ю cashew фисташки фісташки pistachios семечки насіння seeds подсолнечник соняшник sunflower тыквенные гарбузове лен льон flax чиа chia кунжут sesame паста арахисовая арахісова butter сахар цукор sugar мед мёд мед honey шоколад chocolate какао cocoa варенье варення jam джем печенье печиво cookies вафли вафлі waffles торт cake пирожное тістечко пирог пиріг pie зефир зефір мармелад marmalade халва halva конфеты цукерки candy мороженое морозиво ice батончик bar блины млинці pancakes сырники сирники вареники пельмени пельмені dumplings борщ borscht суп soup бульон бульйон broth котлета котлети cutlet каша porridge плов pilaf пицца піца pizza бургер burger шаурма шаурма shawarma гамбургер голубцы голубці запеканка рагу stew салат цезарь caesar оливье олів'є винегрет вінегрет гуляш goulash отбивная відбивна steak стейк шашлык шашлик kebab колбаса ковбаса sausage сосиски sausages ветчина шинка ham бекон bacon сок сік juice чай tea кофе кава coffee латте latte капучино cappuccino какао смузи смузі smoothie компот вода water кола cola пиво beer вино wine квас вареный варений варена варені boiled жареный смажений fried запеченный запечений baked тушеный тушкований stewed копченый копчений smoked соленый солоний salted маринованный маринований pickled сырой сирий сира raw сухой сухий суха dry свежий свіжий fresh замороженный заморожений frozen консервированный консервований canned домашний домашній домашня homemade обезжиренный знежирений nonfat легкий легкий light цельный цільне whole натуральный натуральний natural греческий грецький greek сладкий солодкий sweet острый гострий spicy бабушкин бабусин без with without and with на в с з и і та из із для по со чорний черный black белый білий white красный червоний red зеленый зелений green желтый жовтий yellow большой великий big маленький small мини міні mini соус sauce кетчуп ketchup майонез mayonnaise горчица гірчиця mustard уксус оцет vinegar соль сіль salt перец специи спеції",
  tl = t =>
    String(t || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[’ʼ`]/g, "'");
function Hu(t, e, n) {
  const s = t.length,
    i = e.length;
  if (Math.abs(s - i) > n) return n + 1;
  let l = null,
    r = Array.from({ length: i + 1 }, (c, p) => p);
  for (let c = 1; c <= s; c++) {
    const p = [c];
    let d = c;
    for (let u = 1; u <= i; u++) {
      let h = Math.min(r[u] + 1, p[u - 1] + 1, r[u - 1] + (t[c - 1] === e[u - 1] ? 0 : 1));
      (l && c > 1 && u > 1 && t[c - 1] === e[u - 2] && t[c - 2] === e[u - 1] && (h = Math.min(h, l[u - 2] + 1)),
        (p[u] = h),
        h < d && (d = h));
    }
    if (d > n) return n + 1;
    ((l = r), (r = p));
  }
  return r[i];
}
function $o(t) {
  return /[a-z]/.test(t) ? 2 : /[іїєґ]/.test(t) ? 1 : /[ыэъ]/.test(t) ? 0 : -1;
}
function cc(t) {
  return tl(t)
    .split(/[^a-zа-яіїєґ']+/)
    .filter(e => e.length >= 3);
}
function Tu(t, e) {
  if (e.has(t)) return !0;
  if (t.length < 4) return !1;
  for (const n of e.keys()) {
    if (n.length < 4 || n.length > t.length + 1) continue;
    let s = 0;
    const i = Math.min(n.length, t.length);
    for (; s < i && n[s] === t[s];) s++;
    if (
      s >= Math.max(4, i - 2) &&
      s >= n.length - 2 &&
      /^[аеиоуыэюяьйіїємхвг]*$/.test(t.slice(s)) &&
      /^[аеиоуыэюяьйіїємхвг]*$/.test(n.slice(s))
    )
      return !0;
  }
  return !1;
}
let ys = null;
function _u() {
  if (ys) return ys;
  ys = new Map();
  const t = (e, n) => {
    if (e.length < 3) return;
    const s = ys.get(e) || new Set();
    (n >= 0 ? s.add(n) : (s.add(0), s.add(1)), ys.set(e, s));
  };
  return (
    pe.forEach(e => [0, 1, 2].forEach(n => cc(e[n]).forEach(s => t(s, n)))),
    Eu.split(/\s+/).forEach(e => {
      ((e = tl(e)), e && t(e, $o(e)));
    }),
    ze.items.forEach(e => {
      (e[6] || 1) >= 2 && cc(e[0]).forEach(n => t(n, $o(n)));
    }),
    ys
  );
}
function Cu(t) {
  const e = _u();
  if (t.length < 4 || Tu(t, e)) return { w: t, ok: !0 };
  const n = t.length <= 5 ? 1 : 2,
    s = Q === "uk" ? 1 : Q === "en" ? 2 : 0,
    i = [];
  for (const [c, p] of e) {
    if (Math.abs(c.length - t.length) > n) continue;
    if (c[0] !== t[0]) continue;
    const d = Hu(t, c, n);
    d <= n && i.push({ v: c, d, pref: p.has(s) ? 0 : 1, pc: 0 });
  }
  if (!i.length)
    for (const [c, p] of e) {
      if (c.length <= t.length) continue;
      const d = t === c.slice(0, t.length) ? 0 : 9;
      d === 0 && i.push({ v: c, d, pref: p.has(s) ? 0 : 1, pc: 1 });
    }
  if (!i.length) return { w: t, ok: !1 };
  i.sort((c, p) => c.d - p.d || c.pref - p.pref || c.v.length - p.v.length);
  const l = i[0];
  return i.find(c => c !== l && c.d === l.d && c.pref === l.pref && c.v.length === l.v.length && $o(c.v) === $o(l.v) && !l.pc)
    ? { w: t, ok: !1 }
    : { w: l.v, ok: !0, fixed: !0 };
}
function zo(t) {
  const e = String(t || "");
  let n = !1;
  const s = [];
  return {
    name: e.replace(/[A-Za-zА-Яа-яІіЇїЄєҐґЁё'’]+/g, l => {
      const r = tl(l);
      if (r.length < 3) return l;
      const c = Cu(r);
      return c.ok
        ? c.fixed
          ? ((n = !0), l[0] === l[0].toUpperCase() && l[0] !== l[0].toLowerCase() ? c.w[0].toUpperCase() + c.w.slice(1) : c.w)
          : l
        : (s.push(l), l);
    }),
    changed: n,
    unknown: s,
  };
}
let ze = { v: 0, at: 0, items: [] };
try {
  const t = JSON.parse(localStorage.getItem("tb_cf") || "null");
  t && Array.isArray(t.items) && (ze = t);
} catch {}
let el = !1;
async function Lu(t) {
  if (!(el || !Ot || !ht) && !(!t && Date.now() - ze.at < 6 * 36e5)) {
    el = !0;
    try {
      const e = await _t("/api/foods/list", { v: ze.v });
      ((ze.at = Date.now()),
        !e.same &&
          Array.isArray(e.items) &&
          ((ze.v = e.v), (ze.items = e.items.filter(s => Array.isArray(s) && typeof s[0] == "string").slice(0, 4e3))));
      try {
        localStorage.setItem("tb_cf", JSON.stringify(ze));
      } catch {}
      let n = 0;
      try {
        n = +localStorage.getItem("tb_cfsh") || 0;
      } catch {}
      if (!n) {
        (o.foods || []).slice(0, 20).forEach(s => nl([s[0], 100, s[1], s[2], s[3], s[4], null, s[5] || 0], ""));
        try {
          localStorage.setItem("tb_cfsh", "1");
        } catch {}
      }
    } catch (e) {
      ErB(e);
    }
    el = !1;
  }
}
const ya = t =>
  String(t || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[’ʼ`']/g, "")
    .replace(/\s+/g, " ")
    .trim();
function nl(t, e) {
  if (!Ot || !ht || !t || !t[0] || !(t[2] > 0)) return;
  const n = ya(t[0]);
  if (!e) {
    const s = zo(t[0]);
    if (s.changed || s.unknown.length) return;
  }
  (!e && (pe.some(s => ya(s[0]) === n || ya(s[1]) === n || ya(s[2]) === n) || ze.items.some(s => ya(s[0]) === n))) ||
    _t("/api/foods/add", { f: { n: t[0], k: t[2], p: t[3], f: t[4], c: t[5], w: t[7] || 0, bc: e || "" } })
      .then(s => {
        if (s && s.ok) {
          (ze.items.push([t[0], t[2], t[3], t[4], t[5], t[7] || 0, 1]), (ze.v = s.v || ze.v));
          try {
            localStorage.setItem("tb_cf", JSON.stringify(ze));
          } catch {}
        }
      })
      .catch(() => {});
}
function za(t) {
  (Lu(),
    (t = String(t || "")
      .trim()
      .toLowerCase()));
  const e = o.foods.map((h, m) => ({ n: h[0], v: h.slice(1), src: "c" + m })),
    n = pe.map((h, m) => ({ n: h[hn], v: h.slice(3), src: "d" + m })),
    s = new Set([...e.map(h => ya(h.n)), ...pe.map(h => ya(h[hn]))]),
    i = ze.items
      .map((h, m) => ({ n: h[0], v: [h[1], h[2], h[3], h[4], h[5] || 0, h[5] ? 1 : 0], src: "s" + m, cm: h[6] || 1 }))
      .filter(h => !s.has(ya(h.n))),
    l = [...e, ...n, ...i];
  if (!t) return l;
  const r = h => String(h).toLowerCase().replace(/ё/g, "е").replace(/[’ʼ`]/g, "'");
  t = r(t);
  const c = t.split(/[\s,]+/).filter(Boolean),
    p = c.map(h => (h.length > 4 ? h.slice(0, h.length - 2) : h.slice(0, Math.max(3, h.length - 1)))),
    d = h => {
      h = r(h);
      const m = h.split(/[\s(),\/-]+/).filter(Boolean);
      return h === t
        ? 0
        : h.startsWith(t)
          ? 1
          : c.every(f => m.some(b => b.startsWith(f)))
            ? 2
            : h.includes(t)
              ? 3
              : p.every(f => m.some(b => b.startsWith(f)))
                ? 4
                : c.length > 1 && p.some(f => f.length >= 4 && m.some(b => b.startsWith(f)))
                  ? 6
                  : 9;
    },
    u = h => {
      let m = d(h.n);
      if (h.src[0] === "d") {
        const f = pe[+h.src.slice(1)];
        for (const b of [0, 1, 2]) b !== hn && (m = Math.min(m, d(f[b]) + 0.5));
      }
      return m;
    };
  return l
    .map((h, m) => ({ f: h, s: u(h), i: m }))
    .filter(h => h.s < 9)
    .sort((h, m) => h.s - m.s || h.i - m.i)
    .map(h => Object.assign(h.f, { _s: h.s }));
}
function FRc() {
  const r = o.frec || [];
  return r.length
    ? '<div class="pct-msg" style="margin:2px 0 0">' +
        a("Недавние:") +
        "</div>" +
        r
          .map(
            (n, m) =>
              '<button class="fres" data-a="fpick" data-x="r' +
              m +
              '"><span>' +
              y(n[0]) +
              "</span><small>" +
              (n[7] ? at(n[7]) + " " + a("г") + " · " + et((n[7] * n[1]) / 100) + " " + a("ккал") : et(n[1]) + " " + a("ккал")) +
              "</small></button>",
          )
          .join("")
    : "";
}
function ws(t) {
  if (!String(t || "").trim()) return o._fedit ? "" : FRc();
  const e = za(t).slice(0, 7);
  return e.length
    ? e
        .map(
          n =>
            '<button class="fres' +
            (o._fsrc === n.src ? " on" : "") +
            '" data-a="fpick" data-x="' +
            n.src +
            '"><span>' +
            y(n.n) +
            (n.src[0] === "s" ? ' <i class="fcm" title="' + a("Добавлено пользователями") + '">👥</i>' : "") +
            "</span><small>" +
            et(n.v[0]) +
            " " +
            a("ккал") +
            " · " +
            a("Б") +
            pt(n.v[1]) +
            " " +
            a("Ж") +
            pt(n.v[2]) +
            " " +
            a("У") +
            pt(n.v[3]) +
            "</small></button>",
        )
        .join("")
    : '<div class="pct-msg">' +
        a("Такого продукта нет в списке. Впишите калории и БЖУ на 100 г с упаковки, и приложение его запомнит.") +
        "</div>";
}
function dc(t, e) {
  o._fper = "100";
  const n = Vt(),
    s = n && (t === 99 ? { i: FXv(99) } : n.d[o.mday][t]),
    i = e != null && s && (FXv(t) || [])[e];
  return (
    "<h3>" +
    a(i ? "Изменить продукт" : "Добавить продукт") +
    (s ? " · " + (t === 99 ? a("Вне меню") : a("Приём") + " " + (t + 1)) : "") +
    '</h3><label class="flabel" for="fn" style="margin-top:12px">' +
    a("Продукт") +
    '</label><input class="field" id="fn" maxlength="100" autocomplete="off" placeholder="' +
    a("Начните вводить: курица, рис, творог…") +
    '" style="font:600 16px var(--body)">' +
    (i ? "" : rd("f")) +
    '<div class="pct-msg" id="fhint" style="margin-top:6px"></div><div id="fres" class="stack" style="gap:6px;margin-top:8px">' +
    ws("") +
    '</div><div class="fform" style="margin-top:12px"><div class="wide2 famt"><label class="flabel" id="fgl" for="fg">' +
    a("Граммы") +
    '</label><div class="fqty"><input class="field" id="fg" inputmode="decimal" value="100"><button class="field fub" id="fub" data-a="funit" data-x="t" aria-label="' +
    a("Граммы") +
    " / " +
    a("Штуки") +
    '">' +
    FUb("g") +
    '</button></div><label id="fwl" hidden><span class="flabel">' +
    a("Вес 1 шт, г") +
    '</span><input class="field" id="fw" inputmode="decimal"></label></div><div class="wide2 fprev" id="fprev"></div><div class="wide2" id="fsus"></div><div class="err wide2" id="ferr" style="margin:0;min-height:0"></div><button class="btn primary wide wide2 fgo" data-kbmain="" data-a="fsave" data-x="' +
    (i ? t + ":" + e : t) +
    '">' +
    a(i ? "Сохранить" : t === 99 || FXon(t) ? "Добавить" : "Добавить в меню") +
    "</button>" +
    (i ? '<button class="btn wide wide2 fdelb" data-a="fdel" data-x="' + t + ":" + e + '">' + a("Удалить продукт") + "</button>" : "") +
    '<button class="btn wide wide2" data-a="f100">+ ' +
    a("Добавьте свой продукт") +
    '</button><div class="wide2 fform" id="f100" hidden><div class="wide2"><span class="flabel">' +
    a("Данные с упаковки указаны") +
    '</span><div class="seg two fper"><button data-a="fper" data-x="100" aria-pressed="true">' +
    a("на 100 г") +
    '</button><button data-a="fper" data-x="pc" aria-pressed="false">' +
    a("на 1 шт") +
    '</button></div><small class="muted" id="fperh" hidden style="display:block;font-size:12.5px;margin:6px 2px 0">' +
    a("Сначала укажите вес 1 шт — по нему пересчитаем на 100 г.") +
    '</small></div><label><span class="flabel" data-fl="ккал">' +
    a("ккал / 100 г") +
    '</span><input class="field" id="fk" inputmode="decimal"></label><label><span class="flabel" data-fl="Белки">' +
    a("Белки / 100 г") +
    '</span><input class="field" id="fp" inputmode="decimal"></label><label><span class="flabel" data-fl="Жиры">' +
    a("Жиры / 100 г") +
    '</span><input class="field" id="ff" inputmode="decimal"></label><label><span class="flabel" data-fl="Углеводы">' +
    a("Углеводы / 100 г") +
    '</span><input class="field" id="fc" inputmode="decimal"></label><p class="muted wide2" style="font-size:12.5px;margin:0;line-height:1.4">👥 ' +
    a(
      "Новый продукт попадёт в общую базу Million — другие пользователи тоже смогут его найти. Сохраняется только название и КБЖУ, без ваших данных.",
    ) +
    "</p></div></div>"
  );
}
function FUb(t) {
  return "<b>" + a(t === "pc" ? "шт" : "г") + '</b><span aria-hidden="true">⇄</span>';
}
function vs(t) {
  (o._fper === "pc" && !(t && t[4] > 0) && al("100", !1),
    ["#fk", "#fp", "#ff", "#fc"].forEach((n, s) => {
      const i = w(n);
      i && (i.value = t ? String(o._fper === "pc" ? Math.round((t[s] * t[4]) / 10) / 10 : t[s]).replace(".", Q === "en" ? "." : ",") : "");
    }));
  const e = w("#fw");
  (e && (e.value = t && t[4] ? t[4] : ""),
    t && !(t[4] > 0) && o._funit === "pc" ? Uo("g", !0) : o._funitSet || Uo(t && t[4] && t[5] ? "pc" : "g", !0));
}
function al(t, e) {
  const n = At((w("#fw") || {}).value, 0, 2e3),
    s = w("#fperh");
  if (t === "pc" && !(n > 0)) {
    s && (s.hidden = !1);
    const i = w("#fw");
    return (i && !i.closest("[hidden]") && i.focus(), !1);
  }
  return (
    s && (s.hidden = !0),
    e !== !1 &&
      o._fper !== t &&
      ["#fk", "#fp", "#ff", "#fc"].forEach(i => {
        const l = w(i);
        if (!l || l.value === "") return;
        const r = At(l.value, 0, 1e4),
          c = t === "pc" ? (r * n) / 100 : (r * 100) / n;
        l.value = String(Math.round(c * 10) / 10).replace(".", Q === "en" ? "." : ",");
      }),
    (o._fper = t),
    document.querySelectorAll("[data-a=fper]").forEach(i => i.setAttribute("aria-pressed", String(i.dataset.x === t))),
    document.querySelectorAll("#f100 [data-fl]").forEach(i => {
      i.textContent = a(i.dataset.fl) + (t === "pc" ? " / 1 " + a("шт") : " / 100 " + a("г"));
    }),
    !0
  );
}
function pc(t) {
  t = String(t || "");
  const n = t
    .toLowerCase()
    .replace(/[«»"“”„()]/g, " ")
    .split(/[\s,.\-\/]+/)
    .filter(s => s.length >= 4)
    .sort((s, i) => i.length - s.length);
  const W = x =>
      String(x || "")
        .toLowerCase()
        .replace(/[«»"“”„()]/g, " ")
        .split(/[\s,.\-\/]+/)
        .filter(q => q.length >= 4),
    ok = i => W(i.n).every(x => n.some(q => q.slice(0, 4) === x.slice(0, 4)));
  let e = za(t).find(s => s.src && s.src[0] === "d" && s._s <= 6 && ok(s));
  if (e) return e;
  for (const s of n) if ((e = za(s).find(i => i.src && i.src[0] === "d" && i._s <= 2 && ok(i)))) return e;
  return null;
}
function uc(t, e, n, s, i) {
  if (!(t > 0) || /пив|вин[оа]|beer|wine|водк|горілк|коньяк|віск|виск|лікер|ликер|сидр|cider|whisk|vodka|rum|ром\b/i.test(i || ""))
    return "";
  if (e + n + s > 105 || (e + n + s > 100.5 && Math.abs(t - (4 * e + 9 * n + 4 * s)) > Math.max(25, t * 0.1)))
    return a("Белков, жиров и углеводов вместе больше 100 г на 100 г продукта — так не бывает. Проверьте цифры.");
  const l = 4 * e + 9 * n + 4 * s;
  return l > 0 && Math.abs(t - l) / Math.max(t, l) > 0.35 && Math.abs(t - l) > 40
    ? a("Калории не сходятся с БЖУ: по БЖУ выходит ≈") +
        " " +
        et(l) +
        " " +
        a("ккал") +
        ", " +
        a("а указано") +
        " " +
        et(t) +
        ". " +
        a("Возможно, часть цифр — на порцию, а часть — на 100 г.")
    : "";
}
function ju() {
  const t = w("#fsus");
  if (!t) return;
  t.innerHTML = "";
  const e = Ko();
  if (!e[0] || !(e[2] > 0) || o._fsus === e[0] + "|" + e[2]) return;
  const n = o._fper === "pc" || String(o._fsrc || "")[0] === "d" ? "" : uc(e[2], e[3], e[4], e[5], e[0]),
    s = pc(e[0]);
  if (!s || !(s.v[0] > 0) || Math.abs(e[2] - s.v[0]) / s.v[0] < 0.4) {
    n &&
      (t.innerHTML =
        '<div class="fsus"><b>⚠️ ' +
        a("Проверьте КБЖУ") +
        "</b><span>" +
        n +
        '</span><div><button class="btn" data-a="fper" data-x="ok">' +
        a("Всё верно") +
        "</button></div></div>");
    return;
  }
  const i = s.v[0],
    l = e[2],
    r = e[7] || 0,
    c = r > 0 && o._fper !== "pc" && Math.abs((l * 100) / r - i) / i < 0.35;
  t.innerHTML =
    '<div class="fsus"><b>⚠️ ' +
    a("Проверьте КБЖУ") +
    "</b><span>" +
    a("Обычно «") +
    y(s.n) +
    (Q === "en" ? "”" : "»") +
    " ≈ " +
    et(i) +
    " " +
    a("ккал") +
    " " +
    a("на 100 г") +
    ", " +
    a("а у вас") +
    " " +
    et(l) +
    "." +
    (c ? " " + a("Похоже, это данные на 1 шт, а не на 100 г.") : n ? " " + n : "") +
    "</span><div>" +
    (c ? '<button class="btn primary" data-a="fper" data-x="pcfix">' + a("Это на 1 шт — пересчитать") + "</button>" : "") +
    '<button class="btn" data-a="fper" data-x="ok">' +
    a("Всё верно") +
    "</button></div></div>";
}
function Uo(t, e) {
  const n = o._funit || "g";
  ((o._funit = t), ((w("#fub") || {}).innerHTML = FUb(t)));
  const s = w("#fwl"),
    i = w("#fgl"),
    l = w("#fg");
  if ((s && (s.hidden = t !== "pc"), i && (i.textContent = a(t === "pc" ? "Количество, шт" : "Граммы")), l && n !== t)) {
    const r = At((w("#fw") || {}).value, 0, 5e3),
      c = At(l.value, 0, 5e3);
    (t === "pc" && (o._fg0 = c),
      (l.value = t === "pc" ? (r && c && !e ? Math.max(1, Math.round(c / r)) : 1) : r && c ? Math.round(c * r) : o._fg0 || 100));
  }
}
function hc(t) {
  o._fq = t;
  const e = w("#fres");
  if ((e && (e.innerHTML = ws(t)), o._fauto === !1)) return;
  const n = l => {
    const r = za(l)[0];
    return r && r._s < 6 ? r : null;
  };
  let s = String(t).trim().length >= 2 ? n(t) : null,
    i = null;
  if (
    (!s && String(t).trim().length >= 4 && ((i = zo(t)), i.changed && ((s = n(i.name)), (o._fq = i.name), e && (e.innerHTML = ws(i.name)))),
    s && i && i.changed)
  ) {
    (vs(s.v), (o._fsrc = s.src), FKq(s.v[0], s.n));
    const l = w("#fhint");
    (l && (l.innerHTML = "✏️ " + a("Исправлено: ") + "<b>" + y(i.name) + "</b> → " + y(s.n)), e && (e.innerHTML = ws(i.name)));
  } else if (s) {
    (vs(s.v), (o._fsrc = s.src));
    const l = w("#fhint");
    (l && (l.textContent = a("Подставлено: ") + s.n), e && (e.innerHTML = ws(t)), FKq(s.v[0], s.n));
  } else {
    (vs(null), (o._fsrc = null), String(t).trim().length >= 3 && ao(!0));
    const l = w("#fhint");
    l &&
      (i && i.changed
        ? (l.innerHTML =
            "✏️ " +
            a("Возможно, вы имели в виду: ") +
            '<button class="link" data-a="ffix" data-x="' +
            y(i.name) +
            '">' +
            y(i.name) +
            "</button>")
        : i && i.unknown.length
          ? (l.textContent = a("Проверьте написание: ") + i.unknown.join(", "))
          : (l.textContent = ""));
  }
}
function ao(t) {
  const e = w("#f100");
  e && (e.hidden = t == null ? !e.hidden : !t);
}
function Ko() {
  const t = l => (w(l) || {}).value,
    e = o._funit === "pc",
    n = At(t("#fg"), 0, e ? 1e3 : 1e5),
    s = At(t("#fw"), 0, 2e3),
    i = [
      Y(t("#fn"), 100),
      e ? Math.round(n * s * 10) / 10 : n,
      At(t("#fk"), 0, 1e3),
      At(t("#fp"), 0, 100),
      At(t("#ff"), 0, 100),
      At(t("#fc"), 0, 100),
    ];
  if (o._fper === "pc" && s > 0) for (let l = 2; l < 6; l++) i[l] = Math.round((i[l] * 1e3) / s) / 10;
  return (e && ((i[6] = n), (i[7] = s)), i);
}
function FKq(k, nm) {
  const c = w("#fg");
  if (!o._fedit || !c || !(k > 0) || nm === o._fedit.old[0]) return;
  const p = ((+o._fedit.old[2] || 0) * (+o._fedit.old[1] || 0)) / 100;
  if (!(p > 0)) return;
  const d = Math.max(5, Math.round(((p / k) * 100) / 5) * 5),
    u = At((w("#fw") || {}).value, 0, 5e3);
  c.value = o._funit === "pc" && u ? Math.max(1, Math.round(d / u)) : d;
  const h = w("#fhint");
  h && (h.textContent = a("Замена: ") + nm + " — " + a("количество подобрано под те же калории") + " (~" + et(p) + " " + a("ккал") + ")");
}
function FSim(it) {
  const k = +it[2] || 0,
    P = +it[3] || 0,
    F = +it[4] || 0,
    Cc = +it[5] || 0,
    T = 4 * P + 9 * F + 4 * Cc;
  if (!(k > 0 && T > 0)) return "";
  const v = [(4 * P) / T, (9 * F) / T, (4 * Cc) / T],
    nm = String(it[0] || "").toLowerCase(),
    r = [],
    m0 = pe.findIndex(h => [0, 1, 2].some(b => String(h[b]).toLowerCase() === nm)),
    G = m0 < 0 ? null : Object.keys(Ph).find(x => Ph[x].includes(m0) || (jh[x] || []).includes(m0)),
    PL = G ? [...new Set([...Ph[G], ...(jh[G] || [])])] : pe.map((h, m) => m);
  PL.forEach(m => {
    const h = pe[m];
    if (
      !h ||
      m === m0 ||
      /горчиц|кетчуп|майонез|соус|уксус|специ|приправ|мёд|сахар|варенье|шоколад|кофе|чай|напит|сок\b|борщ|суп|солянк/i.test(h[0])
    )
      return;
    const t2 = 4 * h[4] + 9 * h[5] + 4 * h[6];
    if (!(h[3] > 0 && t2 > 0)) return;
    if ([0, 1, 2].some(b => String(h[b]).toLowerCase() === nm)) return;
    const q = [(4 * h[4]) / t2, (9 * h[5]) / t2, (4 * h[6]) / t2],
      dd = Math.hypot(q[0] - v[0], q[1] - v[1], q[2] - v[2]) + 0.15 * Math.abs(Math.log(h[3] / k));
    dd < (G ? 0.6 : 0.22) && r.push({ m, dd });
  });
  r.sort((x, y0) => x.dd - y0.dd);
  const g = ((+it[2] || 0) * (+it[1] || 0)) / 100;
  return r.length
    ? '<div class="pct-msg" style="margin:2px 0 0">' +
        a("Похожие замены — столько же калорий:") +
        "</div>" +
        r
          .slice(0, 4)
          .map(({ m }) => {
            const h = pe[m],
              gg = Math.max(5, Math.round(((g / h[3]) * 100) / 5) * 5);
            return (
              '<button class="fres" data-a="fpick" data-x="d' +
              m +
              '"><span>' +
              y(h[hn]) +
              "</span><small>" +
              at(gg) +
              " " +
              a("г") +
              " · " +
              et(g) +
              " " +
              a("ккал") +
              "</small></button>"
            );
          })
          .join("")
    : "";
}
function fn() {
  try {
    ju();
  } catch {}
  const t = Ko(),
    e = gn(t),
    n = w("#fprev");
  if (!n) return;
  const s = t[1] > 0 && t[2] > 0,
    i = (l, r) => "<div><b>" + l + "</b><small>" + r + "</small></div>";
  n.innerHTML =
    '<div class="fpw">' +
    (s ? (t[6] ? pt(t[6]) + " " + a("шт") + " · " : "") + pt(t[1]) + " " + a("г") : a("Укажите вес и КБЖУ на 100 г")) +
    '</div><div class="fpt">' +
    i(s ? et(e.k) : "—", a("ккал")) +
    i(s ? pt(e.p) : "—", a("белки, г")) +
    i(s ? pt(e.f) : "—", a("жиры, г")) +
    i(s ? pt(e.c) : "—", a("углеводы, г")) +
    "</div>" +
    (s && VgV(t)
      ? '<div class="pct-msg" style="margin-top:8px">🥦 ' +
        a(
          "Овощи до 500 г за день — это клетчатка: в калории и БЖУ дня Million их не считает, поэтому в меню у продукта 0 ккал. Здесь — его полный состав.",
        ) +
        "</div>"
      : "");
}
function Pu(t) {
  if (!t || t.who == null) return "";
  const e = t.t || {},
    n = [0, 1, 2, 3, 4, 5, 6].map(l => ({ d: l, ms: t.d[l] || [], tt: ea(t.d[l] || []) })),
    s = n.filter(l => l.tt.k > 0);
  let i =
    '<div class="gcur" style="margin:0 0 14px"><div class="gcur-h"><b>📋 ' +
    a("Сейчас у клиента") +
    (t.who ? " · " + y(t.who) : "") +
    '</b><span class="muted">' +
    (t.sent ? a("отправлено ") + R(t.sent) : a("ещё не отправлено")) +
    "</span></div>";
  return (
    (i +=
      '<div class="mpcur-t">' +
      (e.k
        ? "<span><b>" +
          et(e.k) +
          "</b> " +
          a("ккал") +
          "</span>" +
          (e.p ? "<span>" + a("Б") + " <b>" + pt(e.p) + "</b></span>" : "") +
          (e.f ? "<span>" + a("Ж") + " <b>" + pt(e.f) + "</b></span>" : "") +
          (e.c ? "<span>" + a("У") + " <b>" + pt(e.c) + "</b></span>" : "")
        : '<span class="muted">' + a("Норма КБЖУ ещё не задана") + "</span>") +
      "</div>"),
    s.length
      ? ((i +=
          '<div class="stack" style="gap:6px;margin-top:8px">' +
          n
            .map(l =>
              l.tt.k
                ? '<details class="gcurp"><summary><span><b>' +
                  Ee[l.d] +
                  "</b> · " +
                  l.ms.length +
                  " " +
                  a("приём.") +
                  "</span><small>" +
                  et(l.tt.k) +
                  " " +
                  a("ккал") +
                  (e.k ? " · " + Math.round((100 * l.tt.k) / e.k) + "%" : "") +
                  "</small></summary><ol>" +
                  l.ms
                    .map(
                      (r, ri) =>
                        "<li><b>" +
                        a("Приём") +
                        " " +
                        (ri + 1) +
                        '</b> <span class="muted">· ' +
                        et(bs(r).k) +
                        " " +
                        a("ккал") +
                        '</span><br><span class="muted" style="font-size:12.5px">' +
                        r.i.map(c => y(c[0]) + " " + ic(c)).join(", ") +
                        "</span></li>",
                    )
                    .join("") +
                  "</ol></details>"
                : "",
            )
            .join("") +
          '</div><p class="muted" style="margin:8px 2px 0;font-size:12.5px">✍️ ' +
          a(
            "Цели ниже уже заполнены текущей нормой клиента. «Составить меню на неделю» заменит текущее меню — прежнее можно будет вернуть.",
          ) +
          "</p></div>"),
        i)
      : i + '<p class="muted" style="margin:6px 0 0;font-size:13.5px">' + a("Меню ещё не составлено — составьте его ниже.") + "</p></div>"
  );
}
function so(t) {
  const e = t.t || {},
    n = (i, l, r) =>
      '<label><span class="flabel">' +
      l +
      '</span><input class="field" id="' +
      i +
      '" inputmode="decimal" value="' +
      (r || "") +
      '"></label>',
    s = o._tgsec || "";
  return (
    "<h3>" +
    a(s === "k" ? "КБЖУ на день" : s === "m" ? "Меню на неделю" : "Цели на день") +
    (t && t.who ? " · " + y(t.who) : "") +
    "</h3>" +
    (s === "m" || o.home === "coach" || (t && t.who)
      ? ""
      : '<div class="kbnote" style="margin:4px 0 14px"><p>📊 ' +
        a(
          "Калорийность и БЖУ рассчитываются исходя из указанных личных данных, объёма тренировок, интенсивности, пола, возраста и активности.",
        ) +
        "</p><p>🩺 " +
        a("Не заменяет врача, диетолога и профессионального тренера.") +
        '</p><button class="link" data-a="coaches">🔎 ' +
        a("Воспользуйтесь функцией «Найти тренера»") +
        " →</button></div>") +
    (s === "k"
      ? t && t.who != null
        ? (() => {
            const i = t.t || {};
            return (
              '<div class="gcur" style="margin:0 0 12px"><div class="gcur-h"><b>📋 ' +
              a("КБЖУ сейчас") +
              '</b></div><div class="mpcur-t">' +
              (+i.k
                ? "<span><b>" +
                  et(i.k) +
                  "</b> " +
                  a("ккал") +
                  "</span><span>" +
                  a("Б") +
                  " <b>" +
                  pt(i.p || 0) +
                  "</b></span><span>" +
                  a("Ж") +
                  " <b>" +
                  pt(i.f || 0) +
                  "</b></span><span>" +
                  a("У") +
                  " <b>" +
                  pt(i.c || 0) +
                  "</b></span>"
                : '<span class="muted">' + a("Норма КБЖУ ещё не задана") + "</span>") +
              "</div></div>"
            );
          })()
        : ""
      : s === "m"
        ? ""
        : Pu(t)) +
    (s === "m" ? "<div hidden>" : "") +
    '<div id="tgres">' +
    '<p class="muted" style="font-size:14px;margin:6px 0 12px">' +
    a("Одинаковые для всех дней недели. Оставьте поле пустым, если цель не нужна.") +
    "</p>" +
    '<div class="fform">' +
    n("tk", a("Калории, ккал"), e.k) +
    n("tp", a("Белки, г"), e.p) +
    n("tf", a("Жиры, г"), e.f) +
    n("tc", a("Углеводы, г"), e.c) +
    '</div><p class="muted" style="font-size:12.5px;margin:6px 2px 0">' +
    a("Меняете БЖУ — калории пересчитываются сами: Б×4 + Ж×9 + У×4.") +
    '</p><p class="mpsh" id="tsh">' +
    Msh(e.k, e.p, e.f, e.c) +
    '</p><button class="link" data-a="mpauto" style="margin-top:8px">' +
    a("Разложить калории на БЖУ под вес и цель") +
    '</button><button class="btn primary wide" style="margin-top:12px" data-a="mptsave">' +
    a("Сохранить") +
    "</button>" +
    "</div>" +
    '<div style="height:14px"></div>' +
    Bh() +
    (s === "m" ? "</div>" : "") +
    (s === "k"
      ? ""
      : Kn().fm === "man"
        ? (t.d.some(i => i && i.some(l => l.i && l.i.length)) || s === "m" ? "" : gc()) + Fu(t)
        : (s === "m" ? "" : gc()) +
          Du() +
          '<button class="btn wide" style="margin-top:8px" data-a="mpgen">✨ ' +
          (o.confirm === "mpgen"
            ? a("Нажмите ещё раз — текущее меню заменится (его можно будет вернуть)")
            : a("Составить меню на неделю")) +
          '</button><p class="note">' +
          (Kn().mm === "my"
            ? a(
                "Меню составится только из ваших продуктов: приёмы пищи как вы выбрали, продукты чередуются по дням, граммовки — под ваши калории и БЖУ. Любой продукт потом можно заменить.",
              )
            : a(
                "Меню составится из продуктов базы под ваши калории и БЖУ, без исключённых продуктов. Разные блюда по дням, любой продукт потом можно заменить.",
              )) +
          "</p>")
  );
}
function gc() {
  const t = Kn().fm === "man" ? "man" : "auto",
    e = o.home === "coach";
  return (
    '<span class="glbl" style="margin-top:16px;display:block">' +
    a("Как составить меню") +
    '</span><div class="seg two" style="margin-top:6px">' +
    [
      ["auto", lo + a("Million составит меню")],
      ["man", "✍️ " + a("Составлю сам")],
    ]
      .map(([n, s]) => '<button data-a="cfm" data-x="' + n + '" aria-pressed="' + (t === n) + '"><b>' + s + "</b></button>")
      .join("") +
    '</div><p class="muted" style="font-size:13px;margin:6px 2px 0">' +
    a(
      t === "man"
        ? "Вы сами выбираете продукты и граммовки для каждого приёма."
        : e
          ? "Введите данные клиента — и Million составит меню, исходя из них. Или составьте меню сами."
          : "Введите свои данные — и Million составит меню, исходя из них. Или составьте меню сами.",
    ) +
    "</p>"
  );
}
function oo(t) {
  return ((t = Math.max(1, Math.min(6, +t || 3))), Array.from({ length: t }, (e, n) => a("Приём") + " " + (n + 1)));
}
function Fu(t) {
  const e = Kn(),
    n = +e.mn || 4,
    s = t.d.some(i => i && i.some(l => l.i && l.i.length)),
    seg =
      '<span class="glbl" style="margin-top:14px;display:block">' +
      a("Приёмов пищи в день") +
      '</span><div class="seg" style="grid-template-columns:repeat(5,1fr);margin-top:6px">' +
      [2, 3, 4, 5, 6]
        .map(i => '<button data-a="cmn" data-x="' + i + '" aria-pressed="' + (n === i) + '"><b>' + i + "</b></button>")
        .join("") +
      "</div>",
    tx =
      '<p class="muted" style="font-size:13px;margin:10px 2px 0;line-height:1.45">' +
      a(
        "Меню по дням: в каждый приём пищи добавляйте продукты кнопкой «+ Продукт». Сверху дня видно, сколько калорий и БЖУ осталось до цели.",
      ) +
      "</p>",
    mb = c =>
      '<button class="btn ' +
      c +
      ' wide" style="margin-top:10px" data-a="mpempty">' +
      (o.confirm === "mpempty"
        ? a("Нажмите ещё раз — текущее меню заменится (его можно будет вернуть)")
        : a(s ? "Начать новое пустое меню" : "Создать пустое меню на неделю")) +
      "</button>";
  return s ? seg + mb("") : tx + seg + mb("primary");
}
const Ru = {
  cfm(t) {
    (Ke(), (o._calc.fm = t === "man" ? "man" : "auto"), Ue(), (o.confirm = null), Ge(), k());
  },
  mpempty() {
    const t = Vt();
    if (!Ne(t)) return;
    Ke();
    const e = l => At((w(l) || {}).value, 0, 1e4),
      n = { k: e("#tk"), p: e("#tp"), f: e("#tf"), c: e("#tc") };
    if (t.d.some(l => l && l.some(r => r.i && r.i.length)) && o.confirm !== "mpempty") {
      (ti(), (o.confirm = "mpempty"), Ge());
      return;
    }
    o.confirm = null;
    try {
      localStorage.setItem(no(t), JSON.stringify({ t: t.t, d: t.d, cw: t.cw }));
    } catch {}
    n.k && ((t.t = n), CwSv(t));
    const i = oo(+o._calc.mn || 4);
    ((t.d = Array.from({ length: 7 }, () => i.map(l => ({ n: l, i: [] })))),
      mn(t),
      (o.eat = []),
      (o.fsec = "menu"),
      k("ok"),
      W(),
      A(),
      tt(a("Меню готово к заполнению — нажмите «+ Продукт» в приёме пищи")));
  },
};
function Du() {
  const t = Kn(),
    e = t.mm === "my" ? "my" : "db";
  return (
    '<span class="glbl" style="margin-top:14px;display:block">' +
    a("Из каких продуктов составить меню") +
    '</span><div class="seg two" style="margin-top:6px">' +
    [
      ["db", a("Из базы приложения")],
      ["my", a("Из моих продуктов")],
    ]
      .map(([n, s]) => '<button data-a="cmm" data-x="' + n + '" aria-pressed="' + (e === n) + '"><b>' + s + "</b></button>")
      .join("") +
    "</div>" +
    (e === "my" ? e0() + qh() : qh() + '<div class="pct" style="margin-top:10px">' + dd() + "</div>")
  );
}
function sl() {
  const t = [0, 1, 2, 3, 4, 5, 6].filter(n => n !== o.mday),
    e = t.every(n => o._cp.includes(n));
  return (
    "<h3>" +
    a("Копировать «") +
    Ee[o.mday] +
    a("» на дни:") +
    '</h3><div class="days cpd" style="margin-top:14px">' +
    [0, 1, 2, 3, 4, 5, 6]
      .map(
        n =>
          '<button class="day' +
          (n === o.mday ? " src" : "") +
          '" data-a="mpcpick" data-x="' +
          n +
          '" aria-pressed="' +
          o._cp.includes(n) +
          '"' +
          (n === o.mday ? " disabled" : "") +
          '><span class="wd">' +
          le[n] +
          "</span>" +
          (o._cp.includes(n) ? '<span class="ck">✓</span>' : '<span class="ck"></span>') +
          "</button>",
      )
      .join("") +
    '</div><button class="link" style="margin-top:10px" data-a="mpcall">' +
    a(e ? "Снять выбор" : "Выбрать все дни") +
    "</button>" +
    (o._cp.length
      ? '<p class="muted" style="font-size:14px;margin:8px 0 0">' +
        a("Выбрано: ") +
        o._cp
          .slice()
          .sort()
          .map(n => le[n])
          .join(", ") +
        "</p>"
      : "") +
    '<p class="note">' +
    a("Приёмы пищи в выбранных днях будут заменены.") +
    '</p><button class="btn primary wide" data-a="mpcopygo">' +
    a("Копировать") +
    "</button>"
  );
}
function Bu() {
  return (
    "<h3>" +
    a("План питания для клиента") +
    '</h3><label class="flabel" for="mcn" style="margin-top:12px">' +
    a("Имя клиента") +
    '</label><input class="field" id="mcn" maxlength="30" autocomplete="off" style="font:600 16px var(--body)">' +
    (je().length
      ? '<div class="addpills" style="margin-top:8px">' +
        je()
          .map(t => '<button data-a="mcpick" data-x="' + y(t) + '">' + Ma + y(t) + "</button>")
          .join("") +
        "</div>"
      : "") +
    '<label class="flabel" for="mcp" style="margin-top:12px">' +
    a("Название, если нужно") +
    '</label><input class="field" id="mcp" maxlength="30" autocomplete="off" placeholder="' +
    a("Например, «Сушка, 1800 ккал»") +
    '" style="font:600 16px var(--body)"><div class="err" id="mcerr"></div><button class="btn primary wide" data-kbmain="" data-a="mpcreatec" data-x="empty">' +
    a("Создать план") +
    "</button>"
  );
}
function Nu(t) {
  const e = t.t;
  return (
    '<div class="eyebrow">' +
    (t.c ? a("Тренер ") + y(t.c) : a("Тренер")) +
    " · " +
    a("план питания") +
    '</div><h1 style="margin:6px 0 10px">' +
    y(t.name || a("План питания")) +
    "</h1>" +
    (e && e.k
      ? '<div class="why">' +
        a("Цель: ") +
        et(e.k) +
        " " +
        a("ккал") +
        (e.p ? " · " + a("Б") + " " + pt(e.p) : "") +
        (e.f ? " · " + a("Ж") + " " + pt(e.f) : "") +
        (e.c ? " · " + a("У") + " " + pt(e.c) : "") +
        "</div>"
      : "") +
    '<div class="rows" style="margin-top:10px">' +
    t.d
      .map(
        (n, s) =>
          '<div class="row"><span>' +
          Ee[s] +
          '</span><span class="muted">' +
          n.length +
          " " +
          a("приёма") +
          '</span><span class="num">' +
          et(ea(n).k) +
          " " +
          a("ккал") +
          "</span></div>",
      )
      .join("") +
    "</div>" +
    '<p class="note">' +
    a("Так меню увидит клиент: у клиента оно появится само и заменит его меню.") +
    '</p><button class="btn wide" style="margin-top:14px" data-a="close">' +
    a("Закрыть") +
    "</button>"
  );
}
function mc(t) {
  if (!t || !Array.isArray(t.d)) return null;
  const e = Array.from({ length: 7 }, (s, i) =>
      (Array.isArray(t.d[i]) ? t.d[i] : []).slice(0, 8).map(l => ({
        n: Y(l && l.n, 40) || a("Приём пищи"),
        r: Y(l && l.r, 160) || void 0,
        i: (Array.isArray(l && l.i) ? l.i : [])
          .slice(0, 25)
          .map(r =>
            [Y(r[0], 100) || "?", At(r[1], 0, 5e3), At(r[2], 0, 1e3), At(r[3], 0, 100), At(r[4], 0, 100), At(r[5], 0, 100)].concat(
              At(r[6], 0, 100) && At(r[7], 0, 2e3) ? [At(r[6], 0, 100), At(r[7], 0, 2e3)] : [],
            ),
          ),
      })),
    ),
    n = t.t && typeof t.t == "object" ? { k: At(t.t.k, 0, 1e4), p: At(t.t.p, 0, 1e3), f: At(t.t.f, 0, 1e3), c: At(t.t.c, 0, 2e3) } : null;
  return { ci: CiV0(t.ci) ? t.ci : void 0, name: Y(t.name, 30), c: Y(t.c, 40), t: n && (n.k || n.p || n.f || n.c) ? n : null, d: e };
}
function ol(t) {
  try {
    const g = +t[1] || 0,
      r = [t[0], t[2], t[3], t[4], t[5], t[7] || 0, t[7] ? 1 : 0, g];
    ((o.frec = [r, ...(o.frec || []).filter(e => String(e[0]).toLowerCase() !== String(t[0]).toLowerCase())].slice(0, 8)),
      nt.set("frec", JSON.stringify(o.frec)));
  } catch {}
  pe.some(e => e[hn].toLowerCase() === t[0].toLowerCase()) ||
    (nl(t, ""),
    (o.foods = o.foods.filter(e => e[0].toLowerCase() !== t[0].toLowerCase())),
    o.foods.unshift(t[7] ? [t[0], t[2], t[3], t[4], t[5], t[7], 1] : [t[0], t[2], t[3], t[4], t[5]]),
    (o.foods = o.foods.slice(0, 40)),
    nt.set("foods", JSON.stringify(o.foods)));
}
const Iu = {
  mpsel(t) {
    ((o.msel = t), (o.confirm = null), k(), A());
  },
  mday(t) {
    ((o.mday = +t), (o.confirm = null), k(), A());
  },
  mpgenstart(t) {
    if (!de("lite")) return $t("lite", a("Составлять свой план питания можно в тарифе «Лайт» или «Коуч»."), () => {});
    (o.mp.me || ((o.mp.me = ba("me")), mn(o.mp.me)),
      (o.msel = "me"),
      (o.confirm = null),
      (o._tgsec = t === "m" ? "m" : t === "k" ? "k" : ""),
      A(),
      H(so(o.mp.me), "tgt"));
  },
  mpcreate() {
    if (!de("lite")) return $t("lite", a("Составлять свой план питания можно в тарифе «Лайт» или «Коуч»."), () => {});
    ((o.fsec = "menu"), (o.mp.me = ba("me")), mn(o.mp.me), (o.msel = "me"), k("ok"), A());
  },
  mpnewc() {
    if (!sc()) return $t("coach", a("Планы питания для клиентов доступны в тарифе «Коуч»."), () => {});
    H(Bu(), "mpnew");
  },
  mcpick(t) {
    const e = w("#mcn");
    (e && (e.value = t), Ps());
  },
  mpcreatec(t) {
    const e = Y((w("#mcn") || {}).value, 30);
    if (!e) {
      w("#mcerr").textContent = a("Укажите имя клиента.");
      return;
    }
    const n = ba("m" + Date.now().toString(36), { who: e, name: Y((w("#mcp") || {}).value, 30) });
    (o.mp.list.push(n), mn(n), (o.msel = n.id), W(), k("ok"), A());
  },
  mpaddmeal() {
    const t = Vt();
    if (!Ne(t)) return;
    const e = t.d[o.mday];
    e.length >= 8 || (e.push({ n: a("Приём") + " " + (e.length + 1), i: [] }), Tn(t, o.mday), k(), A());
  },
  mpmove(t) {
    const e = Vt();
    if (!Ne(e)) return;
    const [n, s] = t.split(":").map(Number),
      i = e.d[o.mday] || [],
      l = n + s;
    if (l < 0 || l >= i.length) return;
    const r = c => new RegExp("^(" + [a("Приём"), "Приём", "Прийом", "Meal"].join("|") + ") \\d+$").test(String(c || "").trim());
    if ((([i[n], i[l]] = [i[l], i[n]]), r(i[n].n) && r(i[l].n))) {
      const c = i[n].n;
      ((i[n].n = i[l].n), (i[l].n = c));
    }
    MCsw(e, n, l);
    if (o.mday === ta() && e.id === "me") {
      ((o.eat = o.eat.map(d => (d === n ? l : d === l ? n : d))), nt.set("eat_" + mt(), JSON.stringify(o.eat)));
      const c = mt(),
        p = _l(c).map(d => (d === n ? l : d === l ? n : d));
      ((o.eatN[c] = p), nt.set("eatn_" + c, JSON.stringify(p)));
      const v = o.fx && o.fx[c];
      if (v && v.m && (v.m[n] || v.m[l])) {
        const q0 = v.m[n];
        ((v.m[n] = v.m[l]), (v.m[l] = q0), v.m[n] || delete v.m[n], v.m[l] || delete v.m[l], nt.set("fx_" + c, JSON.stringify(v)));
      }
    }
    (Tn(e, o.mday), k("light"), A());
  },
  mpdelmeal(t) {
    const e = Vt();
    Ne(e) &&
      (e.d[o.mday].splice(+t, 1),
      (o.eat = o.eat.filter(n => n !== +t).map(n => (n > +t ? n - 1 : n))),
      (() => {
        const c = mt(),
          v = o.fx && o.fx[c];
        if (!v || !v.m || o.mday !== ta()) return;
        const m = {};
        for (const q0 in v.m) +q0 !== +t && (m[+q0 > +t ? +q0 - 1 : q0] = v.m[q0]);
        ((v.m = m), nt.set("fx_" + c, JSON.stringify(v)));
      })(),
      Tn(e, o.mday),
      A());
  },
  fadd(t) {
    const e = Vt();
    Ne(e) &&
      ((o._fedit = null),
      (o._fauto = !0),
      (o._fsrc = null),
      (o._fq = ""),
      (o._funit = "g"),
      (o._funitSet = !1),
      H(dc(+t), "food"),
      fn(),
      setTimeout(() => {
        const n = w("#fn");
        n && n.focus();
      }, 200));
  },
  funit(t) {
    ((o._funitSet = !0), Uo(t === "t" ? (o._funit === "pc" ? "g" : "pc") : t), fn());
    const e = o._funit === "pc" && !(w("#fw") || {}).value ? w("#fw") : w("#fg");
    (e && (e.focus(), e.select()), k());
  },
  fpick(t) {
    const e = t[0] === "c" ? o.foods[+t.slice(1)] : t[0] === "r" ? (o.frec || [])[+t.slice(1)] : null,
      n = t[0] === "d" ? pe[+t.slice(1)] : null,
      s = t[0] === "s" ? ze.items[+t.slice(1)] : null;
    if (!e && !n && !s) return;
    const i = e
      ? [e[0], e[1], e[2], e[3], e[4], e[5], e[6]]
      : s
        ? [s[0], s[1], s[2], s[3], s[4], s[5] || 0, s[5] ? 1 : 0]
        : [n[hn], n[3], n[4], n[5], n[6], n[7], n[8]];
    ((w("#fn").value = i[0]), vs(i.slice(1)), (o._fsrc = t), (o._fauto = !0));
    const l = w("#fres");
    l && (l.innerHTML = ws(o._fq || ""));
    const r = w("#fhint");
    r && (r.textContent = a("Подставлено: ") + i[0]);
    const c = w("#fg");
    FKq(i[1], i[0]);
    t[0] === "r" && !o._fedit && c && e[7] && o._funit !== "pc" && (c.value = e[7]);
    (c && (c.focus(), c.select()), fn(), k());
  },
  fsave(t) {
    const e = Vt();
    if (!Ne(e)) return;
    const n = Ko();
    if (o._fsrc && o._fauto !== !1) {
      const l = za("").find(r => r.src === o._fsrc);
      l && (n[0] = l.n);
    } else if (n[0]) {
      const l = zo(n[0]);
      l.changed && ((n[0] = Y(l.name, 100)), tt(a("Название исправлено: ") + n[0]));
    }
    const s = String(t).includes(":") ? String(t).split(":").map(Number) : null;
    if ((s && (t = s[0]), !n[0])) {
      w("#ferr").textContent = a("Впишите название продукта.");
      return;
    }
    if (o._funit === "pc" && !(n[7] > 0)) {
      w("#ferr").textContent = a("Укажите вес одной штуки в граммах.");
      return;
    }
    if (!(n[1] > 0)) {
      w("#ferr").textContent = o._funit === "pc" ? a("Укажите количество штук.") : a("Укажите вес в граммах.");
      return;
    }
    if (n[1] > 5e3) {
      w("#ferr").textContent = a("Не больше 5000 г продукта за раз.");
      return;
    }
    if (!(n[2] > 0)) {
      (ao(!0), (w("#ferr").textContent = a("Укажите калории на 100 г или выберите продукт из списка.")));
      return;
    }
    const AD = +t !== 99 && FAd(e);
    if (FXon(+t)) {
      const X = FXa(+t);
      if (!X.it) return;
      if (s) {
        if (!X.it[s[1]]) return;
        X.it[s[1]] = X.it[s[1]][8] && +t !== 99 ? FAm(n, X.it[s[1]][8]) : n;
      } else {
        if (X.it.length >= 25) {
          w("#ferr").textContent = a("В приёме пищи может быть до 25 продуктов.");
          return;
        }
        X.it.push(AD ? FAm(n, AD) : n);
      }
      (ol(n), (o._fedit = null), X.c(), k("ok"), W(), A());
      return;
    }
    const i = e.d[o.mday][+t];
    if (i) {
      if (s) {
        const l = i.i[s[1]];
        if (!l) return;
        const r = w("#fall") && w("#fall").checked,
          c = l[1] > 0 ? n[1] / l[1] : 1;
        i.i[s[1]] = l[8] ? FAm(n, l[8]) : n;
        const p = new Set([o.mday]);
        (r &&
          e.d.forEach((d, u) =>
            (d || []).forEach(h =>
              h.i.forEach((m, f) => {
                if (m === i.i[s[1]] || m[0] !== l[0]) return;
                const b = n.slice(0, 6);
                if (((b[1] = Math.max(1, Math.round(m[1] * c))), n[6] && n[7])) {
                  const v = Math.max(0.5, Math.round((b[1] / n[7]) * 2) / 2);
                  ((b[1] = v * n[7]), b.push(v, n[7]));
                } else b[1] = b[2] > 500 ? b[1] : Math.max(5, Math.round(b[1] / 5) * 5);
                ((h.i[f] = b), p.add(u));
              }),
            ),
          ),
          ol(n),
          (o._fedit = null),
          p.forEach(d => Tn(e, d)),
          k("ok"),
          W(),
          A(),
          p.size > 1 && tt(a("Изменено в днях: ") + p.size));
        return;
      }
      if (i.i.length >= 25) {
        w("#ferr").textContent = a("В приёме пищи может быть до 25 продуктов.");
        return;
      }
      (i.i.push(AD ? FAm(n, AD) : n), ol(n), Tn(e, o.mday), k("ok"), W(), A());
    }
  },
  ffix(t) {
    const e = w("#fn");
    e && ((e.value = t), hc(t), fn(), k());
  },
  fper(t) {
    if (t === "ok") {
      const e = Ko();
      ((o._fsus = e[0] + "|" + e[2]), fn(), k());
      return;
    }
    if (t === "pcfix") {
      (ao(!0), al("pc", !1) && (fn(), k("ok")));
      return;
    }
    al(t) && (fn(), k());
  },
  f100() {
    ao();
    const t = w("#f100");
    if (t && !t.hidden) {
      const e = w("#fk");
      e && e.focus();
    }
    k();
  },
  fedit(t) {
    const e = Vt();
    if (!Ne(e)) return;
    const [n, s] = t.split(":").map(Number),
      i = (FXv(n) || [])[s];
    if (!i) return;
    ((o._fedit = { mi: n, ii: s, old: i.slice() }),
      (o._fauto = !0),
      (o._fsrc = null),
      (o._fq = ""),
      (o._funit = i[6] ? "pc" : "g"),
      (o._funitSet = !0),
      H(dc(n, s), "food"),
      (w("#fn").value = i[0]),
      vs([i[2], i[3], i[4], i[5], i[7] || "", i[6] ? 1 : 0]),
      Uo(o._funit, !0));
    const l = w("#fg");
    if ((l && (l.value = i[6] ? i[6] : i[1]), i[7])) {
      const p = w("#fw");
      p && (p.value = i[7]);
    }
    const r = w("#fres");
    r && (r.innerHTML = FSim(i));
    const c = w("#fhint");
    (c && (c.textContent = a("Измените граммы или КБЖУ — или впишите другой продукт, чтобы заменить его.")), fn(), k());
  },
  fmove(t) {
    const e = Vt();
    if (!Ne(e)) return;
    const [n, s, i] = t.split(":").map(Number),
      l = e.d[o.mday];
    if (!l[n] || !l[i]) return;
    const r = l[n].i.splice(s, 1)[0];
    (r && l[i].i.push(r), (o._fedit = null), Tn(e, o.mday), k("ok"), W(), A(), tt(a("Перенесено в «") + l[i].n + "»"));
  },
  fdelx(t) {
    if (o.confirm !== "fdelx") {
      o.confirm = "fdelx";
      const e = document.querySelector("[data-a=fdelx]");
      e && (e.textContent = a("Нажмите ещё раз, чтобы удалить"));
      return;
    }
    ((o.confirm = null), (o._fedit = null), G.fdel(t), W());
  },
  fdel(t) {
    const e = Vt();
    if (!Ne(e)) return;
    const [n, s] = t.split(":").map(Number),
      X = FXa(n);
    if (X.it && X.it[s]) {
      const v = X.it.splice(s, 1)[0];
      ((o._fdu = { n, s, v, w: o.mday, d: MDt() }),
        clearTimeout(G._fdt),
        (G._fdt = setTimeout(() => {
          o._fdu && o._fdu.v === v && ((o._fdu = null), o.tab === "food" && A());
        }, 8e3)),
        X.c(),
        Jt && W(),
        k(),
        A());
    }
  },
  mswap(t) {
    const e = Vt();
    if (!Ne(e)) return;
    const f = +t,
      dd = e.d[o.mday] || [],
      m = dd[f];
    if (!m || !m.i.length || (e.id === "me" && FXw(MDt()))) return;
    const K = MSk(f),
      u = MSu(f);
    o._msw = o._msw || {};
    const D = e.id === "me" ? MDt() : null,
      ate = !!(D && Cl(D).includes(f)),
      fx = D && o.fx && o.fx[D] && o.fx[D].m && o.fx[D].m[f] ? JSON.parse(JSON.stringify(o.fx[D].m[f])) : null,
      T0 = u ? bsF(u.m) : null,
      M0 = u ? u.m : null;
    let sk = o._msw[K] || [],
      x = MSm(dd, f, sk, T0, M0),
      fb = !1;
    if (x && x.rs) ((sk = sk.filter(j => !String(j).startsWith("m"))), delete x.rs);
    if (x && x.none) {
      fb = x.only ? 2 : 1;
      x = null;
    }
    if (!x) {
      x = MSw(dd, f, sk, T0, M0);
      if (!x && sk.length) ((sk = sk.filter(j => String(j).startsWith("m"))), (x = MSw(dd, f, sk, T0, M0)));
    }
    if (!x) {
      tt(
        a(
          fb
            ? "Из ваших продуктов не получается собрать приём под эти КБЖУ, и в базе блюд нет похожей замены. Добавьте в «Мои продукты» белок, гарнир и овощи."
            : "Нет подходящей замены",
        ),
        4e3,
      );
      return;
    }
    o._msw[K] = sk.concat(x.j);
    fb
      ? tt(
          a(
            fb === 2
              ? "Других вариантов из ваших продуктов нет — предлагаю блюдо из базы."
              : "Из ваших продуктов не получается собрать этот приём под КБЖУ — предлагаю блюдо из базы.",
          ),
          3500,
        )
      : (x.add = (x.add || []).filter(n => !m.i.some(q => q[0] === n))).length &&
        tt(a("Million добавил: ") + x.add.join(", ") + a(" — в ваших продуктах их не хватало для КБЖУ приёма."), 3500);
    const w = JSON.parse(JSON.stringify({ i: m.i, r: m.r || "" }));
    ((m.i = x.i),
      (m.r = x.r),
      (o._mru = u ? Object.assign(u, { n: { i: x.i } }) : { k: K, m: w, n: { i: x.i }, d: D, ate, fx }),
      Tn(e, o.mday),
      fx && MSfx(D, f, null),
      (fx && FXt(D), k("ok"), A()));
  },
  mswu(t) {
    const e = Vt(),
      f = +t,
      u = MSu(f);
    if (!u) return;
    const m = e.d[o.mday][f];
    ((m.i = u.m.i),
      (m.r = u.m.r),
      (o._mru = null),
      o._msw && delete o._msw[u.k],
      Tn(e, o.mday),
      u.fx && u.d && MSfx(u.d, f, u.fx),
      (u.fx && u.d && FXt(u.d), k("ok"), A()));
  },
  fundo() {
    const u = o._fdu;
    if (!u || u.w !== o.mday || u.d !== MDt()) return;
    const X = FXa(u.n);
    if (!X.it) return;
    (X.it.splice(Math.min(u.s, X.it.length), 0, u.v), (o._fdu = null), X.c(), k("ok"), A());
  },
  mpcopy() {
    const t = Vt();
    Ne(t) && ((o._cp = []), H(sl(), "copy"));
  },
  mpcall() {
    const t = [0, 1, 2, 3, 4, 5, 6].filter(e => e !== o.mday);
    ((o._cp = t.every(e => o._cp.includes(e)) ? [] : t), (w("#sheetBody").innerHTML = sl()), k());
  },
  mpcpick(t) {
    ((t = +t), (o._cp = o._cp.includes(t) ? o._cp.filter(e => e !== t) : [...o._cp, t]), (w("#sheetBody").innerHTML = sl()), k());
  },
  mpcopygo() {
    const t = Vt();
    if (!t || !o._cp.length) return W();
    for (const e of o._cp) ((t.d[e] = JSON.parse(JSON.stringify(t.d[o.mday]))), Tn(t, e));
    (k("ok"), W(), A());
  },
  mpclear() {
    const t = Vt();
    if (Ne(t)) {
      if (o.confirm !== "mpclear") {
        ((o.confirm = "mpclear"),
          A(),
          setTimeout(() => {
            o.confirm === "mpclear" && ((o.confirm = null), A());
          }, 3500));
        return;
      }
      ((o.confirm = null), (t.d[o.mday] = oc()), Tn(t, o.mday), A());
    }
  },
  mpkbju() {
    const t = Vt();
    Ne(t) && ((o._cf = o.confirm = null), (o._cwT = t.who == null && !t.cw ? String(ObTq(t)) : ""), (o._tgsec = "k"), H(so(t), "tgt"));
  },
  mpmenu() {
    const t = Vt();
    Ne(t) && ((o._cf = o.confirm = null), (o._cwT = t.who == null && !t.cw ? String(ObTq(t)) : ""), (o._tgsec = "m"), H(so(t), "tgt"));
  },
  mptarget() {
    const t = Vt();
    Ne(t) && ((o._cf = o.confirm = null), (o._cwT = t.who == null && !t.cw ? String(ObTq(t)) : ""), (o._tgsec = ""), H(so(t), "tgt"));
  },
  mpauto() {
    const t = At((w("#tk") || {}).value, 0, 1e4);
    if (!t) {
      const e = w("#tk");
      e && (e.focus(), e.classList.add("need"), setTimeout(() => e.classList.remove("need"), 1600));
      tt(a("Сначала введите калории"));
      return;
    }
    Ke();
    const z = Mz(Kn(), t);
    if (!z) {
      const e = w("#cwt");
      e && (e.scrollIntoView({ block: "center" }), e.focus(), e.classList.add("need"), setTimeout(() => e.classList.remove("need"), 1600));
      tt(a("Укажите вес в расчёте ниже — белки и жиры считаются на кг"));
      return;
    }
    (z.k > t && ((w("#tk").value = z.k), tt(a("Мало калорий на минимум белков и жиров — поднято до ") + z.k + " " + a("ккал"))),
      (w("#tp").value = z.p),
      (w("#tf").value = z.f),
      (w("#tc").value = z.c),
      MshU(),
      k());
  },
  mptsave() {
    const t = Vt();
    if (!t) return;
    const e = s => At((w(s) || {}).value, 0, 1e4),
      n = { k: e("#tk"), p: e("#tp"), f: e("#tf"), c: e("#tc") };
    ((t.t = n.k || n.p || n.f || n.c ? n : null), CwSv(t), MSc(t, 0.1) ? mn(t) : eo(t), k("ok"), W(), A());
  },
  mpdel() {
    const t = Vt();
    if (!(!t || t.who == null)) {
      if (o.confirm !== "mpdel") {
        ((o.confirm = "mpdel"),
          A(),
          setTimeout(() => {
            o.confirm === "mpdel" && ((o.confirm = null), A());
          }, 3500));
        return;
      }
      ((o.confirm = null), Bo(t), (o.msel = "me"), A());
    }
  },
  async mpsend() {
    const t = Vt();
    if (!(!t || t.who == null)) {
      if (!t.d.some(s => s.some(i => i.i.length))) return tt(a("В меню пока нет продуктов. Добавьте хотя бы один приём пищи."));
      if (!Be(t.who)) return $t("coach", a("Планы питания для клиентов доступны в тарифе «Коуч»."), () => {});
      if (!Ot || !ht) {
        H(
          "<h3>" +
            a("Отправка планов питания") +
            '</h3><p class="muted">' +
            a("План питания на неделю передаётся через сервер. Откройте приложение в Telegram и попробуйте ещё раз.") +
            '</p><button class="btn wide" data-a="close">' +
            a("Понятно") +
            "</button>",
          "err",
        );
        return;
      }
      try {
        const e = await _t("/api/mplan/put", { plan: { name: t.name, c: we(), t: t.t, d: t.d, ci: CiPf(t) || void 0 } });
        if (!e.id) throw 0;
        const n = Ye("m" + e.id),
          TX =
            a("План питания на неделю") +
            (t.name ? " «" + t.name + "»" : "") +
            ". " +
            a("Нажмите на ссылку, чтобы добавить его в приложение.");
        ((t.sent = Date.now()), (t.sid = String(e.id)), delete t.got, eo(t), A(), (o._ibl = { l: n, t: TX }));
        if (await IbS(t.who, "m" + e.id)) {
          H(
            "<h3>" +
              a("Отправить план питания") +
              '</h3><p class="muted" style="margin:6px 0 0">' +
              y(t.who || "") +
              (t.name ? " · «" + y(t.name) + "»" : "") +
              '</p><p class="ibok">✅ ' +
              NtT([
                "Меню отправлено — появится у клиента, как только клиент откроет Million.",
                "Меню надіслано — з’явиться в клієнта, щойно клієнт відкриє Million.",
                "Meal plan sent — it shows up for the client as soon as the client opens Million.",
              ]) +
              '</p><button class="btn wide" style="margin-top:14px" data-a="ibshare">' +
              NtT(["Отправить ссылку тоже", "Надіслати також посилання", "Send the link too"]) +
              '</button><button class="btn primary wide" style="margin-top:8px" data-a="close">' +
              a("Закрыть") +
              "</button>",
            "ibdone",
          );
          return;
        }
        $e(n, TX);
      } catch {
        H(
          "<h3>" +
            a("Не удалось отправить") +
            '</h3><p class="muted">' +
            a("Сервер недоступен или нет тарифа «Коуч». Попробуйте ещё раз.") +
            '</p><button class="btn wide" data-a="close">' +
            a("Закрыть") +
            "</button>",
          "err",
        );
      }
    }
  },
  async mpchk() {
    const t = o.mp.me;
    if (!t) return;
    if (!t.d.some(s => s.some(i => i.i.length))) {
      tt(a("В меню пока нет продуктов. Добавьте хотя бы один приём пищи."));
      return;
    }
    if (!Ot || !ht) {
      H(
        "<h3>" +
          a("Отправка меню") +
          '</h3><p class="muted">' +
          a("Меню на неделю передаётся через сервер. Откройте приложение в Telegram и попробуйте ещё раз.") +
          '</p><button class="btn wide" data-a="close">' +
          a("Понятно") +
          "</button>",
        "err",
      );
      return;
    }
    k("light");
    const e = "f" + (await Zn({ v: 1, n: we(), un: ha(), name: t.name || "", t: t.t, d: t.d, ci: CcE(t.cci) })),
      n = await fs({ k: "r", r: e });
    if (!n) {
      H(
        "<h3>" +
          a("Не удалось отправить") +
          '</h3><p class="muted">' +
          a("Сервер недоступен. Попробуйте ещё раз через минуту.") +
          '</p><button class="btn wide" data-a="close">' +
          a("Закрыть") +
          "</button>",
        "err",
      );
      return;
    }
    ((t.chk = Date.now()),
      eo(t),
      A(),
      $e(Ye("y" + n), (we() || "") + a(": проверь, пожалуйста, моё меню на неделю. Нажми на ссылку, чтобы открыть его в приложении.")));
  },
  mchkacc() {
    const t = o._recvF;
    if (!t) return;
    if (!Be(Y((w("#mwname") || {}).value, 30) || t.o.n)) return $t("coach", a("Проверять меню клиентов можно в тарифе «Коуч»."), () => {});
    const e = Y((w("#mwname") || {}).value, 30) || t.o.n || a("Клиент");
    (CiAx(e, t.o.ci), Lo(e, t.o.un));
    let n = o.mp.list.find(s => s.rh === t.h);
    (n
      ? (Object.assign(n, { who: e, name: t.o.name || n.name, t: t.o.t, d: t.o.d, rv: Date.now() }), mn(n))
      : ((n = ba("m" + Date.now().toString(36), { who: e, name: t.o.name || a("Меню на неделю"), t: t.o.t, d: t.o.d, rv: Date.now() })),
        (n.rh = t.h),
        o.mp.list.push(n),
        mn(n)),
      (o.seen = [t.h, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      (o._recvF = null),
      (o.msel = n.id),
      (o.mday = ta()),
      (o.tab = "food"),
      W(),
      k("ok"),
      A(),
      window.scrollTo(0, 0));
  },
};
async function $u(t, e) {
  let n = null;
  try {
    n = await Hn(t.slice(1));
  } catch {}
  if (!n || !Array.isArray(n.x) || !n.s) {
    H("<h3>" + a("Не удалось открыть ссылку") + '</h3><button class="btn wide" data-a="close">' + a("Закрыть") + "</button>", "err");
    return;
  }
  o._rst = { o: n, h: e };
  const s = new Date(+n.s);
  H(
    "<h3>↩️ " +
      a("Вернуть тренировку") +
      '</h3><p class="muted" style="margin:6px 0 12px">«' +
      y(n.n || "") +
      "» · " +
      s.getDate() +
      " " +
      ie[s.getMonth()] +
      '</p><div class="stack" style="gap:6px">' +
      n.x
        .map(
          ([i, l]) =>
            '<div class="bwrow" style="pointer-events:none"><span>' +
            y(i) +
            '</span><span class="muted">' +
            l.map(r => (r[2] === 1 ? a("Р") + " " : r[2] === 2 ? a("П") + " " : "") + Nt(r[0]) + "×" + r[1]).join(", ") +
            "</span></div>",
        )
        .join("") +
      '</div><button class="btn primary wide" style="margin-top:14px" data-a="rstok">' +
      a("Вернуть в историю") +
      '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
      a("Отмена") +
      "</button>",
    "rst",
  );
}
async function zu(t, e) {
  const n = (s, i) =>
    H(
      "<h3>" + s + '</h3><p class="muted">' + i + '</p><button class="btn primary wide" data-a="close">' + a("Понятно") + "</button>",
      "gift",
    );
  if (Ot)
    try {
      const s = await fetch(Ot.replace(/\/$/, "") + "/api/gift", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ initData: B.initData, code: t.slice(1) }),
        }),
        i = await s.json().catch(() => ({}));
      if (s.ok && i.ok)
        return (
          (o.seen = [e, ...o.seen].slice(0, 30)),
          nt.set("seen", JSON.stringify(o.seen)),
          await Zs(),
          A(),
          k("ok"),
          n(
            "🎁 " + a("Подарок активирован"),
            a("Тариф «") +
              Na(i.giftPlan) +
              (((i.giftPlan === "coach" ? i.coach : i.lite) || 0) * 1e3 - Date.now() > 50 * 365 * 864e5
                ? a("» включён бесплатно навсегда.")
                : a("» включён бесплатно до ") + Ia(i.giftPlan === "coach" ? i.coach : i.lite) + "."),
          )
        );
      if (i.error === "used") return n(a("Подарок уже использован"), a("По этой ссылке уже активировали доступ. Попросите новую ссылку."));
      if (i.error === "expired") return n(a("Ссылка устарела"), a("Срок действия подарочной ссылки истёк. Попросите новую ссылку."));
      throw 0;
    } catch {
      n(a("Не удалось активировать подарок"), a("Сервер недоступен. Откройте ссылку ещё раз чуть позже."));
    }
}
async function Uu(t, e) {
  const n = () =>
    H(
      "<h3>" +
        a("Не удалось открыть меню") +
        '</h3><p class="muted">' +
        a("Ссылка устарела или сервер недоступен. Попросите клиента отправить меню ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Закрыть") +
        "</button>",
      "err",
    );
  if (!Ot) return n();
  try {
    const s = await _t("/api/mplan/get", { id: t.slice(1) }),
      i = s && s.plan && s.plan.r;
    if (typeof i != "string" || i[0] !== "f") return n();
    const l = await Hn(i.slice(1)),
      r = mc(l);
    if (!r) return n();
    ((r.n = Y(l.n, 30)), (r.un = ga(l.un)), (r.ci = CiInU(l.ci)));
    if (OwnL(r.un)) return;
    ((o._recvF = { o: r, h: e }), H(Ku(r), "mchk"));
  } catch {
    n();
  }
}
function Ku(t) {
  const e = t.t,
    n = je(),
    kn = KCf(t.n, t.un, t.ci),
    s = kn || t.n || "";
  return (
    '<div class="eyebrow">📥 ' +
    a("Меню на проверку") +
    '</div><h3 style="margin:4px 0 6px">' +
    (t.n ? y(t.n) + " · " + a("меню на неделю") : a("Клиент прислал меню на проверку")) +
    "</h3>" +
    (e && e.k
      ? '<div class="why">' +
        a("Цель: ") +
        et(e.k) +
        " " +
        a("ккал") +
        (e.p ? " · " + a("Б") + " " + pt(e.p) : "") +
        (e.f ? " · " + a("Ж") + " " + pt(e.f) : "") +
        (e.c ? " · " + a("У") + " " + pt(e.c) : "") +
        "</div>"
      : "") +
    '<div class="rows" style="margin-top:10px">' +
    t.d
      .map((i, l) => {
        const r = ea(i);
        return (
          '<div class="row"><span>' +
          Ee[l] +
          '</span><span class="muted">' +
          i.length +
          " " +
          a("приёма") +
          '</span><span class="num">' +
          et(r.k) +
          " " +
          a("ккал") +
          "</span></div>"
        );
      })
      .join("") +
    "</div>" +
    KCl(
      "mwname",
      kn,
      '<label style="display:block;margin-top:14px"><span class="flabel">' +
        a("Имя клиента") +
        '</span><input class="field" id="mwname" maxlength="30" value="' +
        y(s) +
        '" style="font:600 16px var(--body)"></label>' +
        (n.length
          ? '<div class="addpills" style="margin-top:8px">' +
            n.map(i => '<button data-a="mwpick" data-x="' + y(i) + '">' + Ma + y(i) + "</button>").join("") +
            "</div>"
          : ""),
    ) +
    '<p class="note">' +
    a("Сохраните меню в план клиента — откроется редактор. Исправьте продукты и граммы и отправьте назад кнопкой «Отправить клиенту».") +
    '</p><button class="btn primary wide" style="margin-top:6px" data-a="mchkacc">✅ ' +
    a("Сохранить и проверить") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Не сейчас") +
    "</button>"
  );
}
async function Gu(t, e) {
  const n = () =>
    H(
      "<h3>" +
        a("Не удалось открыть план питания") +
        '</h3><p class="muted">' +
        a("Ссылка устарела или сервер недоступен. Попросите тренера отправить план ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Закрыть") +
        "</button>",
      "err",
    );
  if (!Ot) return n();
  let s = null,
    i = null;
  try {
    ((s = await _t("/api/mplan/get", { id: t.slice(1) })), (i = mc(s && s.plan)));
  } catch {}
  if (!i) return n();
  if (s.own || MnOwn(t.slice(1))) return H(Nu(i), "mrecv");
  await MnAuto(i, { id: t.slice(1), h: e }, 1);
}
function qu() {
  const t = i => pe[i],
    e = (i, l) => [t(i)[hn], l, t(i)[3], t(i)[4], t(i)[5], t(i)[6]],
    n = oo(4),
    s = i => [
      { n: n[0], i: [e(16, 70), e(12, 200), e(27, 100)] },
      { n: n[1], i: [e(0, 180), e(17 + (i % 2), 80), e(33, 150), e(36, 10)] },
      { n: n[2], i: [e(11, 170), e(29, 80)] },
      { n: n[3], i: [e(4 + (i % 2), 170), e(23, 200), e(31, 150)] },
    ];
  ((o.mp.me = ba("me", { t: { k: 2200, p: 150, f: 65, c: 250 } })), (o.mp.me.d = [0, 1, 2, 3, 4, 5, 6].map(s)), mn(o.mp.me));
}
