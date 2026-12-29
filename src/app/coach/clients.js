function Qt(t) {
  const n = Qt0(t);
  if (!CiOn || !t || !t.cid || CiC0(n)) return n;
  const k = CiI(t.cid);
  return k ? k.n : n;
}
function Qt0(t) {
  if (t.cw) {
    const s = CiC(t.cw);
    return s ? s.n : t.cw;
  }
  if (t.ci) {
    const k = CiFi(t.ci);
    if (k) return k.n;
  }
  const e = o.plans.find(i => i.who && ((i.id && t.pid && i.id === t.pid) || (i.done && t.id && i.done === t.id)));
  if (e && e.who) return e.who;
  const n = String(t.un || "").toLowerCase();
  if (n) {
    const i = (o.cl || []).find(l => String(Ve(l.n) || "").toLowerCase() === n);
    if (i) return i.n;
    try {
      for (const l of o.cl || []) {
        const r = me(l.n);
        if (r && String(r.un || "").toLowerCase() === n) return l.n;
      }
    } catch {}
  }
  const s = CiC(t.c);
  return s ? s.n : t.c || a("Клиент");
}
const I = (t, e) =>
  String(t || "")
    .trim()
    .toLowerCase() ===
  String(e || "")
    .trim()
    .toLowerCase();
function Bi(t, e) {
  const n = r => t[r] && (t[r].ss || t[r][3] === 1);
  if (!n(e) && !n(e + 1)) return null;
  let s = e;
  for (; s > 0 && n(s);) s--;
  let i = e;
  for (; n(i + 1);) i++;
  let l = 0;
  for (let r = 0; r < s; r++) n(r + 1) && !n(r) && l++;
  return { letter: String.fromCharCode(65 + l), pos: e - s + 1, size: i - s + 1, from: s, to: i };
}
const Ni = (t, e) => {
  const n = Bi(t, e);
  return n ? '<span class="sst">' + SsN(n.size) + " " + n.letter + " · " + n.pos + "/" + n.size + "</span>" : "";
};
function Ir(t, e) {
  const n = (o.ex[e] || "").toLowerCase();
  if (!n) return null;
  const HW = t.who != null ? t.who : t._hw;
  if (HW != null) {
    if (!(HW || "").trim()) return null;
    const c = o.reps.filter(p => (t.id && p.pid && p.pid === t.id) || (t.done && p.id && p.id === t.done));
    for (const p of [...c, ...o.reps]) {
      if (!I(Qt(p), HW)) continue;
      const d = p.e.find(u => ExK(u[0]) === ExK(n));
      if (d) return { r: p, e: d };
    }
    return null;
  }
  const s = c => c.sets.some(p => p[0] === e && !p[3]),
    i = String(t.name || "")
      .trim()
      .toLowerCase(),
    l = t.srcw && o.hist.find(c => c.id === t.srcw && s(c));
  if (l) return { w: l };
  if (i) {
    const c = o.hist.find(
      p =>
        String(p.pname || "")
          .trim()
          .toLowerCase() === i && s(p),
    );
    if (c) return { w: c };
  }
  const r = o.hist.find(s);
  return r ? { w: r } : null;
}
function Qp(t, e) {
  const n = (o.ex[e] || "").toLowerCase();
  if (!n) return "";
  const s = (i, l) => {
    const r = l ? l.filter(c => !c[2]) : null;
    return (
      '<div class="sets">' +
      i
        .map(([c, p], d) => '<span class="chip' + xi(c, p, r && r[d]) + '"><i>' + (d + 1) + "</i>" + CwL(c) + "<b>×</b>" + p + "</span>")
        .join("") +
      "</div>"
    );
  };
  const HW = t.who != null ? t.who : t._hw;
  if (HW != null) {
    if (!(HW || "").trim()) return "";
    const i = o.reps.filter(l => (t.id && l.pid && l.pid === t.id) || (t.done && l.id && l.id === t.done)),
      seen = new Set(),
      R = [];
    for (const l of [...i, ...[...o.reps].sort((x, v) => (x.d < v.d ? 1 : x.d > v.d ? -1 : 0))]) {
      if (seen.has(l) || !Array.isArray(l.e)) continue;
      seen.add(l);
      if (!I(Qt(l), HW)) continue;
      const r = l.e.find(d => ExK(d[0]) === ExK(n));
      r && R.push([l, r]);
      if (R.length >= 1) break;
    }
    if (!R.length) return "";
    return (
      '<div class="prevf">' +
      R.map(([l, r], k) => {
        const c = (r[1] || []).filter(d => d[1] > 0),
          p = (r[1] || []).map((d, u) => (d[3] ? u + 1 + ": " + d[3] : "")).filter(Boolean);
        return (
          (k ? '<div class="pfh" style="margin-top:8px">' : '<div class="pfh">') +
          "<span>" +
          a(k ? "Раньше" : t._hw != null ? "Результат клиента в прошлый раз" : "Сделано в прошлый раз") +
          "</span><span>" +
          E(l.d) +
          "</span></div>" +
          (RpA(l, l.e.indexOf(r))
            ? RpCh(
                RpA(l, l.e.indexOf(r)),
                c.map(d => [d[0], d[1]]),
                k || !r[2] ? null : r[2].filter(d => !d[2]),
              )
            : c.length
              ? s(c, k ? null : r[2])
              : '<div class="pfc">' + a("Не выполнено") + "</div>") +
          (p.length ? '<div class="pfc">' + y(p.join(" · ")) + "</div>" : "") +
          (r[3] ? '<div class="pfc">' + y(r[3]) + "</div>" : "")
        );
      }).join("") +
      "</div>"
    );
  }
  {
    const i = Ir(t, e),
      l = i && i.w;
    if (!l) return "";
    const r = l.sets.filter(p => p[0] === e && !p[3]),
      c = l.plan && (l.plan.find(p => p.x === e) || {}).s;
    return (
      '<div class="prevf"><div class="pfh"><span>' +
      a("Сделано в прошлый раз") +
      "</span><span>" +
      E(q(l.s)) +
      "</span></div>" +
      s(
        r.map(p => [p[1], p[2]]),
        c,
      ) +
      "</div>"
    );
  }
}
const En = t =>
  String(t || "")
    .replace(/^[^·]*\d+\s*·\s*/, "")
    .replace(/\s*\((розвантаження|разгрузка|deload)\)\s*$/i, "")
    .trim()
    .toLowerCase();
function $r(t) {
  if (!t || !t.date) return [];
  const e = En(t.name),
    n = t.items
      .map(i => i.x)
      .sort()
      .join(","),
    s = z(t.date).getDay();
  return o.plans
    .filter(
      i =>
        i.id !== t.id &&
        !i.done &&
        i.date > t.date &&
        (i.who || "") === (t.who || "") &&
        (e
          ? En(i.name) === e
          : z(i.date).getDay() === s &&
            i.items
              .map(l => l.x)
              .sort()
              .join(",") === n),
    )
    .sort((i, l) => (i.date < l.date ? -1 : 1));
}
function tt(t) {
  let e = document.getElementById("toast");
  (e || ((e = document.createElement("div")), (e.id = "toast"), document.body.appendChild(e)),
    (e.textContent = t),
    (e.className = "show"),
    clearTimeout(tt._t),
    (tt._t = setTimeout(() => {
      e.className = "";
    }, arguments[1] || 2600)));
}
function zr(t) {
  const e = $r(t),
    n = z(t.date),
    s = e.length ? Math.round((z(e[e.length - 1].date) - n) / 6048e5) : 0;
  return e.length ? Math.max(1, s) : 4;
}
function Ii(t, e) {
  if (e === "one" || !t.date) return { upd: [], add: [] };
  const n = e === "next" ? 1 : zr(t),
    s = $r(t),
    i = da(t.date),
    l = [],
    r = [];
  for (let c = 1; c <= n; c++) {
    const p = q(dt(z(i), 7 * c)),
      d = q(dt(z(p), 6)),
      u = q(dt(z(t.date), 7 * c)),
      h = s.find(f => f.date >= p && f.date <= d),
      m = o.plans.find(f => f.date === u && f.id !== t.id && (f.who || "") === (t.who || "") && !f.done);
    h ? l.push(h) : m ? l.push(m) : (s.length && u > s[s.length - 1].date) || r.push(u);
  }
  return { upd: l, add: r };
}
function PrM(O, N, T) {
  const K = e => e.x || e.n,
    tw = v => {
      const w = (v || []).filter(d => !(d[2] > 0)).map(d => +d[0] || 0);
      return w.length ? Math.max(...w) : 0;
    };
  return N.map(ni => {
    const c = JSON.parse(JSON.stringify(ni)),
      oi = O.find(e => K(e) === K(ni)),
      ti = T.find(e => K(e) === K(ni));
    if (!oi || !ti) return c;
    const off = tw(ti.s) - tw(oi.s);
    /* each set is compared with its own old one (`SoP`); a draft of an older version has no marks: a warm-up added above (or removed) shifts the working sets */
    const tg = ni.s.some(d => SoO.has(d)),
      wn = v => v.filter(d => d[2] > 0).length,
      wo = wn(oi.s),
      wd = wn(c.s) - wo,
      ld = c.s.length - oi.s.length,
      sh = wd > 0 && ld > 0 ? Math.min(wd, ld) : wd < 0 && ld < 0 ? Math.max(wd, ld) : 0;
    c.s.forEach((d, j) => {
      const J = tg ? (SoO.get(ni.s[j]) ?? -1) : d[2] > 0 ? (sh > 0 && j >= wo ? -1 : j) : j - sh,
        od = oi.s[J],
        td = ti.s[J];
      if (od && td && +d[0] === +od[0] && (d[2] || 0) === (td[2] || 0)) d[0] = td[0];
      else if (off && +d[0] > 0) d[0] = Math.max(0, Math.round((+d[0] + off) * 100) / 100);
      if (od && td && d[1] === od[1] && (+d[4] || 0) === (+od[4] || 0)) {
        d[1] = td[1];
        +td[4] > 0 ? ((d[2] = d[2] || 0), (d[3] = d[3] || ""), (d[4] = td[4])) : d.length > 4 && (d.length = 4);
      }
    });
    return c;
  });
}
function Zp(t) {
  if (!t.id || !t.date) return "";
  const e = t._prop || "one",
    n = Ii(t, "next"),
    s = zr(t),
    i = Ii(t, "all"),
    l = n.upd[0]
      ? E(n.upd[0].date) + (En(n.upd[0].name) === En(t.name) && En(t.name) ? "" : " · " + a("заменит план"))
      : E(n.add[0]) + " · " + a("создаст копию"),
    r = i.upd.filter(c => !(En(c.name) === En(t.name) && En(t.name))).length;
  return (
    '<div class="pct" style="margin:10px 0 8px;gap:8px"><b>🔁 ' +
    a("Перенести изменения") +
    '</b><span class="muted" style="font-size:12.5px;line-height:1.4">' +
    a(
      "Ваши правки перенесутся в такую же тренировку следующих недель, рост весов по неделям сохранится. Если такой тренировки нет — на тот же день недели (план того дня заменится или создастся копия).",
    ) +
    '</span><div class="seg" style="grid-template-columns:repeat(3,1fr)">' +
    [
      ["one", a("Только этот день"), ""],
      ["next", a("Следующая неделя"), l],
      ["all", s + " " + a("нед. вперёд"), TrN(i.upd.length + i.add.length) + (r ? " · " + a("заменит") + " " + r : "")],
    ]
      .map(
        ([c, p, d]) =>
          '<button data-a="pprop" data-x="' +
          c +
          '" aria-pressed="' +
          (e === c) +
          '"><b>' +
          p +
          "</b>" +
          (d ? "<small>" + d + "</small>" : "") +
          "</button>",
      )
      .join("") +
    "</div></div>"
  );
}
function Ur(t, NP) {
  const e = new Set(t.items.map(s => s.x));
  let n = "",
    VPn = 0;
  o._sot ||
    t.items.forEach((s, i) => {
      const S = SoT(s.s),
        [oi, oj] = String(t._oc || "").split(":");
      /* the open comment field goes with its set */ S !== s.s && t._oc && +oi === i && (t._oc = i + ":" + S.indexOf(s.s[+oj]));
      s.s = S;
    });
  return (
    t.items.length ? NP || (n += Wp(t)) : (n += a('<div class="empty sm">Добавьте упражнения ниже.</div>')),
    t.items.forEach((s, i) => {
      Yt = IuP(s);
      const l = Bi(t.items, i),
        r = ce(o.ex[s.x]);
      ((n +=
        '<div class="pitem' +
        (l ? " ss" : "") +
        '">' +
        (l ? '<div><span class="sst">' + SsN(l.size) + " " + l.letter + " · " + l.pos + "/" + l.size + "</span></div>" : "") +
        '<div class="pitem-h"><b>' +
        (r ? "❤️ " : i + 1 + ". ") +
        y(o.ex[s.x] || "?") +
        ' <button class="renb" style="padding:0 4px;vertical-align:-2px" data-a="ren" data-x="ex:' +
        s.x +
        ':plan" aria-label="' +
        a("Переименовать упражнение") +
        '">' +
        Fa +
        "</button>" +
        (r
          ? ""
          : '<button class="renb prepb" style="vertical-align:-2px" data-a="prep" data-x="' +
            i +
            '" aria-label="' +
            a("Заменить упражнение") +
            '">' +
            Rt.swap +
            "</button>") +
        (r ? "</b>" : '<span class="muted" style="font-weight:600;font-size:13px">· ' + s.s.length + " " + a("подх.") + "</span></b>") +
        (t.items.length > 1 ? '<span class="mvb">' + '<span class="dgh" aria-hidden="true">' + DGI + "</span>" + "</span>" : "") +
        '<button data-a="prm" data-x="' +
        i +
        '" aria-label="' +
        a("Убрать упражнение") +
        '">×</button></div>' +
        (r
          ? '<textarea class="cin" rows="2" data-pi="' +
            i +
            '" data-pc="ex" maxlength="300" placeholder="' +
            a("Кардио: время, пульс, темп — например, 20 мин, пульс 110–130") +
            '" aria-label="' +
            a("Комментарий к упражнению") +
            '">' +
            y(s.c || "") +
            "</textarea></div>"
          : Qp(t, s.x) +
            (i > 0
              ? '<button class="ssb" data-a="pss" data-x="' +
                i +
                '" aria-pressed="' +
                !!s.ss +
                '"><i class="chn">⛓</i> ' +
                (s.ss ? a("В суперсете с «") + y(o.ex[t.items[i - 1].x] || "?") + "»" : a("Суперсет с предыдущим")) +
                "</button>"
              : "") +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="stepb" style="margin:0" data-a="pstep" data-x="' +
            i +
            '">' +
            a("Шаг веса") +
            ": <b>" +
            Bn(s.st || Dn(s.x)) +
            "</b></button>" +
            DbL(o.ex[s.x]) +
            '</div><textarea class="cin" rows="1" data-pi="' +
            i +
            '" data-pc="ex" maxlength="300" placeholder="' +
            a("Комментарий к упражнению: техника, темп, хват…") +
            '" aria-label="' +
            a("Комментарий к упражнению") +
            '">' +
            y(s.c || "") +
            "</textarea>" +
            (VPn++ ? "" : Vp()) +
            s.s.map((c, p) => Yp(i, p, c)).join("") +
            (s.s.length ? "" : '<button class="wsadd" data-a="psadd" data-x="' + i + a('">+ Подход</button>')) +
            "</div>")),
        (Yt = null));
    }),
    (n +=
      '</div><button class="addex" style="margin-top:12px" data-a="ppick">+ ' +
      a("Упражнение") +
      "</button>" +
      Mg(t) +
      '<div class="cardadd"><div class="h2row" style="margin-top:14px"><h2>❤️ ' +
      a("Добавить кардио") +
      '</h2></div><div class="addpills">' +
      sr.map((s, i) => '<button data-a="pcardio" data-x="' + i + '">+ ' + y(a(s)) + "</button>").join("") +
      '</div><label style="display:flex;align-items:center;gap:8px;margin-top:8px"><span class="flabel" style="margin:0">' +
      a("Время, мин") +
      '</span><input class="field" id="pcmin" inputmode="numeric" maxlength="3" placeholder="20" autocomplete="off" style="width:90px"></label><div class="newex" style="margin-top:8px"><input id="pcname" maxlength="60" placeholder="' +
      a("Свой вид кардио") +
      '" autocomplete="off"><button class="btn" data-a="pcardio" data-x="own">' +
      a("Добавить") +
      "</button></div></div>"),
    n
  );
}
function tu(t) {
  const e = o.gen,
    n = t._tpl;
  return (
    "<h3>" +
    (e && e.msl ? a("Тренировка") + " " + (n + 1) : a("День") + " " + (n + 1) + (e && e.wd && e.wd[n] != null ? " · " + le[e.wd[n]] : "")) +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:13.5px">' +
    (e && e.msl ? a("Эта тренировка повторяется по кругу сплита.") : a("Так этот день будет повторяться каждую неделю программы.")) +
    '</p><div><label class="flabel" for="pname">' +
    a("Название, если нужно") +
    '</label><input class="field" id="pname" maxlength="60" value="' +
    y(t.name) +
    '" placeholder="' +
    a("Например, «Грудь и спина»") +
    '" autocomplete="off" style="font:600 16px var(--body)"></div>' +
    a('<h2>Упражнения</h2><div class="stack">') +
    Ur(t, 1) +
    '<div class="err" id="perr"></div><button class="btn primary wide" style="margin-top:4px" data-a="psave">' +
    a("Сохранить день") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="ptplback">' +
    a("Назад к программе без сохранения") +
    "</button>"
  );
}
function Un() {
  const t = o.pe,
    e = new Set(t.items.map(i => i.x));
  if (t._tpl != null) return tu(t);
  PeT(t);
  const n = !t.id && !t._src && !t.items.length;
  let s =
    "<h3>" +
    (t.id ? a("Изменить план") : a("Новый план")) +
    "</h3>" +
    (!t.id && !t._src && !t.items.length
      ? '<p class="muted" style="margin:6px 0 4px;font-size:14px">' +
        a("Выберите, что тренируем, — и Million составит тренировку. Или составьте тренировку сами.") +
        "</p>"
      : "") +
    (t._src ? '<div class="demo" style="margin-top:10px"><span>' + y(t._src) + "</span></div>" : "") +
    (n
      ? '<div class="seg two gmode" style="margin-top:14px">' +
        [
          ["auto", lo + a("Million составит")],
          ["man", "✍️ " + a("Составлю сам")],
        ]
          .map(
            ([i, l]) =>
              '<button data-a="pemode" data-x="' + i + '" aria-pressed="' + ((t._m || "auto") === i) + '"><b>' + l + "</b></button>",
          )
          .join("") +
        "</div>" +
        ((t._m || "auto") === "auto"
          ? '<div class="kbnote pgen" style="margin:10px 0 0"><p class="muted" style="margin:0 0 10px;font-size:13.5px">' +
            a(
              "Выберите, что тренируем. Упражнения, подходы и веса подберутся под цель, уровень и здоровье. Любое упражнение потом можно заменить.",
            ) +
            '</p><div class="addpills">' +
            yc
              .map(
                i =>
                  '<button data-a="pmus" data-x="' +
                  i[0] +
                  '" aria-pressed="' +
                  (t._mg || []).includes(i[0]) +
                  '">' +
                  y(i[Q === "uk" ? 2 : Q === "en" ? 3 : 1]) +
                  "</button>",
              )
              .join("") +
            '</div><button class="btn primary wide" style="margin-top:12px" data-a="pmgo"' +
            ((t._mg || []).length ? "" : " disabled") +
            ">✨ " +
            a("Составить тренировку") +
            ((t._mg || []).length ? " (" + (t._mg || []).length + ")" : "") +
            '</button><button class="link" style="margin-top:10px;font-size:13.5px" data-a="pmode" data-x="auto">' +
            a("Программа на несколько недель →") +
            "</button></div>"
          : '<p class="muted" style="font-size:13px;margin:8px 2px 0">' +
            a("Вы сами выбираете упражнения, подходы, веса и отдых. Нажмите «+ Упражнение» ниже.") +
            "</p>")
      : "") +
    '<div class="stack" style="margin-top:14px;gap:12px">' +
    a('<div><label class="flabel" for="pdate">Дата</label><input class="field" type="date" id="pdate" value="') +
    t.date +
    '"></div><div><label class="flabel" for="pname">' +
    a("Название, если нужно") +
    '</label><input class="field" id="pname" maxlength="60" value="' +
    y(t.name) +
    a('" placeholder="Например, «Грудь и спина»" autocomplete="off" style="font:600 16px var(--body)"></div></div>') +
    (t.who != null
      ? a(
          '<div style="margin-top:10px"><label class="flabel" for="pwhoname">Имя клиента</label><input class="field" id="pwhoname" maxlength="30" value="',
        ) +
        y(t.who) +
        a('" placeholder="Например, Иван" autocomplete="off" style="font:600 16px var(--body)">') +
        (je().length
          ? '<div class="addpills" style="margin-top:8px">' +
            je()
              .map(i => '<button data-a="pwhopick" data-x="' + y(i) + '">' + Ma + y(i) + "</button>")
              .join("") +
            "</div>"
          : "") +
        "</div>"
      : "") +
    (t.who != null && !String(t.who).trim() ? "" : LWk(t.who || "", 0)) +
    a('<h2>Упражнения</h2><div class="stack">');
  return (
    (s +=
      Ur(t) +
      Zp(t) +
      a('<div class="err" id="perr"></div><button class="btn primary wide" style="margin-top:4px" data-a="psave">Сохранить план</button>')),
    t.id &&
      (s +=
        '<button class="btn danger wide" style="margin-top:10px" data-a="pdel">' +
        (o.confirm === "pdel" ? a("Нажмите ещё раз, чтобы удалить") : a("Удалить план")) +
        "</button>"),
    s
  );
}
const an = () => (DvCl(o.cl), CiV(), nt.set("cl", JSON.stringify(o.cl || [])), CRch());
function We() {
  try {
    const me = ha().toLowerCase(),
      nm = we();
    if (me) {
      let ch = 0;
      (o.cl || []).forEach(c => {
        if (c.un && String(c.un).replace(/^@/, "").toLowerCase() === me && !(nm && I(c.n, nm)) && !c.self) {
          delete c.un;
          ch = 1;
        }
      });
      ch && an();
    }
  } catch {}
  const t = new Map(),
    e = n => {
      ((n = String(n || "").trim()), n && !t.has(n.toLowerCase()) && t.set(n.toLowerCase(), n));
    };
  return (
    (o.cl || []).forEach(n => e(n.n)),
    o.plans.forEach(n => n.who && e(n.who)),
    o.reps.forEach(n => e(Qt(n))),
    rt && Object.keys(rt).forEach(e),
    ((o.mp && o.mp.list) || []).forEach(n => n.who && e(n.who)),
    [...t.values()].filter(n => !_i(n))
  );
}
const je = () => We(),
  ha = () => {
    try {
      return String(Wa().username || "")
        .replace(/[^A-Za-z0-9_]/g, "")
        .slice(0, 32);
    } catch {
      return "";
    }
  },
  ga = t =>
    String(t || "")
      .replace(/^@/, "")
      .replace(/[^A-Za-z0-9_]/g, "")
      .slice(0, 32),
  us = t => (String(t || "").match(/\p{L}|\p{N}/u) || ["?"])[0].toUpperCase(),
  Kr = t => {
    const e = {
      а: "a",
      б: "b",
      в: "v",
      г: "g",
      ґ: "g",
      д: "d",
      е: "e",
      є: "e",
      ё: "e",
      ж: "zh",
      з: "z",
      и: "i",
      і: "i",
      ї: "i",
      й: "i",
      к: "k",
      л: "l",
      м: "m",
      н: "n",
      о: "o",
      п: "p",
      р: "r",
      с: "s",
      т: "t",
      у: "u",
      ф: "f",
      х: "h",
      ц: "c",
      ч: "ch",
      ш: "sh",
      щ: "sh",
      ы: "y",
      э: "e",
      ю: "yu",
      я: "ya",
      ь: "",
      ъ: "",
    };
    return String(t || "")
      .toLowerCase()
      .replace(/[^\p{L}]/gu, "")
      .split("")
      .map(n => (e[n] != null ? e[n] : n))
      .join("")
      .replace(/y/g, "i")
      .replace(/h/g, "");
  };
function $i(t) {
  const e = Kr(t),
    n = Ve(t).toLowerCase();
  return je().filter(s => {
    if (I(s, t)) return !1;
    const i = Ve(s).toLowerCase();
    if (n && i && n === i) return !0;
    const l = Kr(s);
    return e.length < 3 || l.length < 3
      ? !1
      : e.startsWith(l) || l.startsWith(e) || (e.length >= 4 && l.length >= 4 && e.slice(0, 4) === l.slice(0, 4));
  });
}
function Ve(t) {
  const e = (o.cl || []).find(s => I(s.n, t));
  if (!e) return "";
  if (e.un) return e.un;
  const n = String(e.c || "").match(/@([A-Za-z0-9_]{5,32})/);
  return n ? n[1] : "";
}
function Lo(t, e) {
  if (((e = ga(e)), !t || !e)) return;
  try {
    const me = ha();
    if (me && me.toLowerCase() === e.toLowerCase()) return;
  } catch {}
  o.cl = o.cl || [];
  let n = o.cl.find(s => I(s.n, t));
  (n || ((n = { n: t, at: Date.now() }), o.cl.push(n)), n.un !== e && ((n.un = e), an()));
}
let ma = (() => {
    try {
      return JSON.parse(localStorage.getItem("tb_ava2") || "{}");
    } catch {
      return {};
    }
  })(),
  zi = 0,
  Gr = 0;
const AVX = new Set();
function hs(t) {
  const e = String(t || "").toLowerCase(),
    n = e && ma[e];
  return n && n.i && /^data:image\//.test(n.i) ? '<img src="' + n.i + '" alt="" onerror="this.remove()">' : "";
}
async function eu() {
  if (zi || !Ot || !ht || Date.now() - Gr < 6e4) return;
  const t = [
    ...new Set(
      We()
        .map(Ve)
        .filter(Boolean)
        .map(e => e.toLowerCase())
        .concat([...AVX]),
    ),
  ]
    .slice(0, 40)
    .filter(e => !ma[e] || Date.now() - ma[e].t > (ma[e].i ? 864e5 : 36e5));
  if (t.length) {
    ((zi = 1), (Gr = Date.now()));
    try {
      const e = await _t("/api/avatars", { us: t }),
        n = (e && e.a) || {};
      let s = 0;
      for (const i of t) {
        const l = n[i] || "";
        ((!ma[i] || ma[i].i !== l) && (s = 1), (ma[i] = { i: l, t: Date.now() }));
      }
      try {
        localStorage.setItem("tb_ava2", JSON.stringify(ma));
      } catch {}
      s && (A(), Jt === "cd" && !w("#sheet").hidden && (w("#sheetBody").innerHTML = Cs()));
    } catch {}
    zi = 0;
  }
}
function PRp(p) {
  return !!(p && p.who && p.date <= mt() && o.reps.some(r => r.d === p.date && I(Qt(r), p.who)));
}
function Oo(t) {
  const e = o.plans.filter(r => I(r.who, t) && !r.done),
    n = o.reps.filter(r => I(Qt(r), t)).sort((r, c) => (r.d < c.d ? 1 : -1)),
    s = (o.cl || []).find(r => I(r.n, t)),
    i = mt(),
    l = e.filter(r => r.date >= i).sort((r, c) => (r.date < c.date ? -1 : 1))[0] || null;
  return {
    pl: e.filter(r => r.date >= i && !PRp(r)).length,
    rp: n.length,
    last: n[0] ? n[0].d : null,
    fresh: n.some(r => !r.sn),
    unread: n.filter(r => !r.sn).length,
    next: l,
    note: (s && s.c) || "",
    meas: !!(rt && Object.keys(rt).some(r => I(r, t))),
  };
}
function nu() {
  return (
    "<h3>" +
    a("Новый клиент") +
    '</h3><p class="muted" style="margin:6px 0 12px">' +
    a("Добавьте клиента, чтобы составлять ему программы, планы и меню и следить за прогрессом.") +
    '</p><label><span class="flabel">' +
    a("Имя клиента") +
    '</span><input class="field" id="cln" maxlength="30" placeholder="' +
    a("например, Олена") +
    '" style="font:600 16px var(--body)"></label><label style="display:block;margin-top:10px"><span class="flabel">' +
    a("Контакт или заметка (необязательно)") +
    '</span><input class="field" id="clc" maxlength="60" placeholder="@username, ' +
    a("цель, телефон…") +
    '" style="font:500 16px var(--body)"></label><div class="err" id="clerr"></div><button class="btn primary wide" style="margin-top:12px" data-a="clsave">' +
    a("Добавить клиента") +
    "</button>"
  );
}
function qr(t) {
  const e = o.reps.filter(n => I(Qt(n), t)).sort((n, s) => (n.d < s.d ? 1 : n.d > s.d ? -1 : 0));
  return (
    '<i id="clcardmark" data-n="' +
    y(t) +
    '" data-list="1" hidden></i><button class="link" data-a="clcard" data-x="' +
    y(t) +
    '" style="margin-bottom:6px">‹ ' +
    y(t) +
    '</button><h3 style="margin:0 0 4px">📋 ' +
    a("Отчёты") +
    (e.length ? " · " + e.length : "") +
    "</h3>" +
    (e.length
      ? '<p class="muted" style="margin:0 0 12px;font-size:13px">' +
        a("Нажмите на отчёт, чтобы открыть его полностью.") +
        '</p><div class="stack">' +
        e.map(Zr).join("") +
        "</div>"
      : '<p class="gnote" style="margin-top:8px">' +
        a(
          "Клиент ещё не присылал отчёты. Они появятся здесь, когда он проведёт тренировку по вашему плану и нажмёт «Отправить отчёт тренеру».",
        ) +
        "</p>") +
    '<button class="btn wide" style="margin-top:14px" data-a="climp" data-x="' +
    y(t) +
    '">⤓ ' +
    a("Импорт истории тренировок") +
    "</button>"
  );
}
async function jo(t) {
  ((o.clsec = "train"), await G.clcard(t), H(Gi(t), "clplans"));
}
document.addEventListener(
  "toggle",
  e => {
    e.target && e.target.id === "pshist" && (G.__psh = e.target.open);
  },
  !0,
);
function PRw(t) {
  if (o.pOpen.has(t.id)) return Da(t);
  const e = mt(),
    n = t.date === e,
    s = t.date < e,
    F = PFx(t),
    rp = t.done && o.reps.find(h => h.id === t.done),
    mk = !F && (s || n) && !t.done,
    h = t.st || ((s || n) && PRp(t) ? "done" : s ? "miss" : ""),
    pc = rp ? gs(rp).pct : 0,
    st = rp
      ? '<i class="' + (pc >= 100 ? "ok" : "") + '">' + (pc >= 100 ? "✓ " : "") + a("Отчёт получен · план выполнен на ") + pc + "%</i>"
      : F || (t.who && t.st === "done")
        ? '<i class="ok">✓ ' + a("Выполнено") + "</i>"
        : t.sent && t.chg
          ? '<i class="ch">✏️ ' + a("есть изменения") + "</i>"
          : t.got
            ? '<i class="ok">✓ ' + a("План доставлен ") + R(t.got) + "</i>"
            : t.sent
              ? "<i>🔗 " + a("Ссылка создана ") + R(t.sent) + "</i>"
              : "<i>○ " + a("Не отправлено") + "</i>";
  return (
    '<div class="prw"><button class="prwm" data-a="' +
    (rp ? "ropen" : "ptog") +
    '" data-x="' +
    y(rp ? t.done : t.id) +
    '"><small>' +
    E(t.date) +
    (t.cmf ? " · " + a("Клиент перенёс с {d}").replace("{d}", E(t.cmf)) : "") +
    "</small><b>" +
    y(t.name || a("Тренировка")) +
    "</b><small>" +
    st +
    "</small></button>" +
    (mk
      ? '<span class="prk"><button data-a="pmark" data-x="' +
        y(t.id) +
        ':1" aria-pressed="' +
        (h === "done") +
        '" aria-label="' +
        a("Выполнено") +
        '">✓</button><button class="no" data-a="pmark" data-x="' +
        y(t.id) +
        ':0" aria-pressed="' +
        (h === "miss") +
        '" aria-label="' +
        a("Не выполнено") +
        '">✕</button></span>'
      : "") +
    '<button class="prgo" data-a="ptog" data-x="' +
    y(t.id) +
    '" aria-label="' +
    a("Показать упражнения") +
    '">▾</button></div>'
  );
}
function PWk(L) {
  return '<div class="pwk">' + L.map(PRw).join("") + "</div>";
}
function au(t) {
  const e0 = o.plans.filter(r => I(r.who, t) && !r.done).sort((r, c) => (r.date < c.date ? -1 : 1)),
    T0 = mt(),
    e = e0.filter(r => r.date >= T0 && !PRp(r)),
    PS = e0.filter(r => !e.includes(r)).reverse(),
    PH = PS.length
      ? '<details class="lwk" id="pshist"' +
        (G.__psh ? " open" : "") +
        "><summary><span>🗂 " +
        a("Прошедшие планы") +
        "</span><small>" +
        TrN(PS.length) +
        " · " +
        a("отметьте, выполнено или нет") +
        '</small></summary><div style="margin:6px 0 12px">' +
        (() => {
          const g = [];
          PS.forEach(r => {
            const c = da(r.date),
              L = g.length && g[g.length - 1];
            L && L.k === c ? L.p.push(r) : g.push({ k: c, p: [r] });
          });
          return g
            .map(x => {
              const u = z(x.k),
                h = dt(u, 6);
              return (
                '<div class="pwkh">' +
                u.getDate() +
                (u.getMonth() !== h.getMonth() ? " " + ie[u.getMonth()] : "") +
                "–" +
                h.getDate() +
                " " +
                ie[h.getMonth()] +
                "</div>" +
                PWk(x.p)
              );
            })
            .join("");
        })() +
        "</div></details>"
      : "";
  let n =
    '<div class="h2row" id="clplans" style="margin-top:16px"><h2>' +
    a("Запланировано") +
    (e.length ? " · " + e.length : "") +
    "</h2></div>";
  if (!e.length) return n + '<p class="gnote">' + a("Пока нет тренировок. Создайте тренировку или программу — кнопки выше.") + "</p>" + PH;
  const s = {};
  e.forEach(r => {
    const c = da(r.date);
    (s[c] = s[c] || []).push(r);
  });
  const i = Object.keys(s).sort(),
    l = i.find(r => r >= da(mt())) || i[0];
  return (
    n +
    '<div class="clweeks" style="margin-left:0">' +
    i
      .map((r, c) => {
        const p = "w:" + t + "|" + r,
          d = un[p] != null ? un[p] : r === l,
          u = z(r),
          h = dt(u, 6);
        return (
          '<button class="clwk" data-a="clwk2" data-x="' +
          y(t + "|" + r) +
          '" aria-expanded="' +
          d +
          '"><b>' +
          u.getDate() +
          (u.getMonth() !== h.getMonth() ? " " + ie[u.getMonth()] : "") +
          "–" +
          h.getDate() +
          " " +
          ie[h.getMonth()] +
          "</b><span>" +
          TrN(s[r].length) +
          '</span><span class="go">' +
          (d ? "▴" : "▾") +
          "</span></button>" +
          (d
            ? '<button class="btn primary wide wksend" data-a="wksend" data-x="' +
              y(t + "|" + r) +
              '">📤 ' +
              a("Отправить неделю") +
              " · " +
              TrN(s[r].length) +
              "</button>" +
              (r === i[i.length - 1]
                ? '<button class="btn wide" style="margin-top:6px" data-a="wkcopy" data-x="' +
                  y(t + "|" + r) +
                  '">📋 ' +
                  a("Скопировать на следующую неделю") +
                  "</button>"
                : "") +
              PWk(s[r])
            : "")
        );
      })
      .join("") +
    "</div>" +
    PH
  );
}
const Wr = {};
function su(t) {
  return (
    "<h3>💬 " +
    a("Написать") +
    " · " +
    y(t) +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:13.5px">' +
    a(
      "Million откроет чат с клиентом в Telegram. Для этого нужен его username — один раз впишите его, дальше кнопка будет сразу открывать чат.",
    ) +
    '</p><input class="field" id="clun" maxlength="40" autocomplete="off" autocapitalize="off" placeholder="@username" style="font:600 16px var(--body)"><div class="err" id="clunerr"></div><button class="btn primary wide" style="margin-top:12px" data-a="clunsave">' +
    a("Сохранить и написать") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="clcardh" data-x="' +
    y(t) +
    '">' +
    a("Назад") +
    '</button><p class="note">' +
    a(
      "Username видно в профиле клиента в Telegram: строка, которая начинается с @. Если клиент открыл вам доступ или прислал замеры, Million запоминает его username сам.",
    ) +
    "</p>"
  );
}
const ou = [
  { id: "p8", n: "8 тренировок", s: 8, price: 4800, days: 35 },
  { id: "p12", n: "12 тренировок", s: 12, price: 6600, days: 45 },
  { id: "m", n: "Месяц онлайн", s: 0, price: 2500, days: 30 },
  { id: "one", n: "Разовое", s: 1, price: 700, days: 7 },
];
/* t = a client: a linked one (booking) has the memberships of the coach's schedule */
function fa(t) {
  const z0 = t && ZapPks(t);
  if (z0) return z0;
  try {
    const t = JSON.parse(localStorage.getItem("tb_packs") || "null");
    if (Array.isArray(t) && t.length) return t;
  } catch {}
  return ou;
}
function Ui(t) {
  const e = Fe(t);
  return (e && ZapNx(e.pay)) || null;
}
const Ki = (t, e) => (t && t.tot != null ? t.tot : (e && e.s) || 0),
  iu = (t, e) => {
    const n = Ki(t, e);
    return t && t.tot != null && e && n !== e.s
      ? n > 0
        ? TrN(n) + " · " + (t.days || "") + " " + a("дн.")
        : a("Без лимита занятий")
      : a(e ? e.n : (t && t.pn) || "");
  };
function Po(t) {
  const e = Ui(t);
  if (!e || (e.bk && e.tot == null && !(e.left < 0) && !e.until)) return { cls: "", t: a("Оплата не ведётся"), s: "", none: 1 };
  const n = fa(t).find(l => l.id === e.pk) || { s: 0, n: e.pn || "" },
    s = { s: Ki(e, n), n: n.n },
    i = e.bk && !e.until ? 1 / 0 : Math.round((z(e.until) - z(mt())) / 864e5),
    g = i >= 0 && ZapP2(e);
  /* booking: an unlimited membership and lessons beside it; l = both parts in full */
  if (g)
    return {
      cls: g.n < 0 || (i <= 3 && !g.on) ? "warn" : "ok",
      t: g.s,
      l: [g.t, g.l],
      /* the payment to remind about: the lessons when they go on after the unlimited one */
      nx: g.on ? { until: e.z.e, left: g.n } : e,
      s: g.n < 0 ? a("Примите оплату") : i <= 3 && !g.on ? a("Напомните об оплате") : "",
      dl: i,
    };
  return e.left < 0 || i < 0
    ? { cls: "bad", t: e.left < 0 ? a("Долг: ") + TrN(-e.left) : a("Оплата просрочена"), s: a("Примите оплату"), dl: i }
    : (s.s && e.left <= 2) || i <= 3
      ? { cls: "warn", t: s.s ? a("Осталось ") + TrN(e.left) : a("Заканчивается ") + R(z(e.until)), s: a("Напомните об оплате"), dl: i }
      : {
          cls: "ok",
          t: s.s ? e.left + " " + a("из") + " " + TrN(s.s) : e.until ? a("Оплачено до ") + R(z(e.until)) : a("Без лимита занятий"),
          s: "",
          dl: i,
        };
}
const Vr = t => {
  const e = Fe(t);
  return e && e.fmt === "on" ? "on" : "off";
};
function lu(t) {
  const e = mt(),
    n = q(new Date(Ra(Date.now()))),
    s = o.reps.filter(c => I(Qt(c), t)),
    i = s.filter(c => c.d >= n && c.d <= e);
  let l = null;
  try {
    const c = rt && Object.keys(rt).find(d => I(d, t)),
      p = aa("bw");
    if (c) {
      const d = rt[c].filter(u => u[p] > 0);
      d.length && (l = d[d.length - 1][p]);
    }
  } catch {}
  const r = i.reduce((c, p) => {
    try {
      return c + gs(p).t;
    } catch {
      return c;
    }
  }, 0);
  const T_ = (w, v, m) =>
    '<div class="tile wk"><i class="twm" aria-hidden="true">' + w + '</i><span class="num">' + v + "</span><small>" + m + "</small></div>";
  return (
    '<div class="tiles two clkt">' +
    T_("Workout", i.length, TrS(a("трен. за неделю"), i.length)) +
    T_("Weight", r ? (r >= 1e3 ? at(Math.round(r / 100) / 10) + a(" т") : oe(r)) : "—", a("тоннаж")) +
    T_("Body", l ? On(BwR(l)) : "—", a("вес, ") + Z()) +
    T_("Report", s.length, a("отчётов")) +
    "</div>"
  );
}
function QT(e, x, n, s, i, l) {
  return (
    '<button class="qbtn' +
    (l ? " clnw" : "") +
    '" data-a="' +
    e +
    '" data-x="' +
    x +
    '"><i class="qbg" aria-hidden="true">' +
    n +
    '</i><span class="qi">' +
    n +
    "</span><span><b>" +
    s +
    "</b>" +
    (i ? "<small>" + i + "</small>" : "") +
    "</span></button>"
  );
}
function Fo(t) {
  return '<div class="qmenu qgrid clq clq3">' + t.map(([e, n, s, i, l]) => QT(e, y(o._cln || ""), n, s, i, l)).join("") + "</div>";
}
function CMv(who) {
  const L = o.plans
    .filter(p => p.who && p.cmf && !p.cmfa && !p.done && p.date >= mt() && (!who || I(p.who, who)))
    .sort((x, z) => (z.cmv || 0) - (x.cmv || 0));
  if (!L.length) return "";
  return (
    '<div class="kbnote cmvbox" style="margin:0 0 12px"><b>🔄 ' +
    a(who ? "Клиент перенёс тренировку" : "Клиенты перенесли тренировки") +
    '</b><div class="cmvl">' +
    L.slice(0, 6)
      .map(
        p =>
          '<button class="cmvr" data-a="' +
          (who ? "pview" : "clcard") +
          '" data-x="' +
          y(who ? p.id : p.who) +
          '"><span>' +
          (who ? "" : "<b>" + y(p.who) + "</b> · ") +
          "«" +
          y(p.name || a("Тренировка")) +
          "» " +
          E(p.cmf) +
          " → <b>" +
          E(p.date) +
          '</b></span><span class="go">›</span></button>',
      )
      .join("") +
    '</div><button class="btn wide" style="margin-top:8px" data-a="cmvok" data-x="' +
    y(who || "") +
    '">✓ ' +
    a("Понятно") +
    "</button></div>"
  );
}
const ClIc = {
  msg: '<svg class="ci" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7.5L7 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/></svg>',
  off: '<svg class="ci" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>',
  on: '<svg class="ci" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18h2"/></svg>',
  pay: '<svg class="ci" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="2.2"/><path d="M2.5 10h19M6.5 15h3.5"/></svg>',
  ask: '<svg class="ci" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>',
  sw: '<svg class="ci sw" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5h15M15.5 5l3.5 3.5-3.5 3.5M20 15.5H5M8.5 12 5 15.5 8.5 19"/></svg>',
};
function ClAcc(t) {
  const on = yn(t),
    pe = Pe[String(t).toLowerCase()],
    gone = pe && pe.gone;
  return on && !gone
    ? '<button class="clacc on" data-a="clsec" data-x="other"><i></i>' +
        (pe && pe.t0 ? a("Доступ открыт с ") + R(pe.t0 * 1e3) : a("Доступ открыт")) +
        "</button>"
    : '<span class="claccw"><span class="clacc off"><i></i>' +
        a(gone ? "Доступ закрыт" : "Нет доступа") +
        '</span><button class="clacc ask" data-a="shask" data-x="' +
        y(t) +
        '">' +
        ClIc.ask +
        a("Запросить") +
        "</button></span>";
}
function sn(t) {
  const e = Oo(t),
    n = Po(t),
    s = Vr(t),
    i = o.clsec || "train";
  o._cln = t;
  let l =
    '<i id="clcardmark" data-n="' +
    y(t) +
    '" hidden></i><div class="clhx"><span class="clav big">' +
    y(us(t)) +
    hs(Ve(t)) +
    '</span><div style="min-width:0"><div class="eyebrow">' +
    a("Клиент") +
    '</div><h3 style="margin:4px 0 2px">' +
    y(t) +
    "</h3>" +
    ClAcc(t) +
    (e.note ? '<p class="muted" style="margin:0;font-size:13px">' + y(e.note) + "</p>" : "") +
    '</div></div><div class="clpills"><button class="clpill" data-a="clshare" data-x="' +
    y(t) +
    '">' +
    ClIc.msg +
    a("Написать") +
    '</button><button class="clpill" data-a="clfmt" data-x="' +
    y(t) +
    '">' +
    (s === "on" ? ClIc.on + a("Онлайн") : ClIc.off + a("Офлайн")) +
    ClIc.sw +
    '</button><button class="clpill ' +
    (n.none ? "none" : n.cls) +
    '" data-a="clpay" data-x="' +
    y(t) +
    '" aria-label="' +
    y(n.t) +
    '">' +
    ClIc.pay +
    "<span>" +
    y(n.none ? a("Оплата") : n.t) +
    "</span></button></div>" +
    lu(t) +
    '<div style="height:12px"></div>';
  if (i === "train")
    ((l += CMv(t)),
      !e.next &&
        e.pl === 0 &&
        (l +=
          '<div class="cnote" style="margin:0 0 10px"><span style="flex:1">' +
          (JRpn(t) ? a("Возвращаем отправленные тренировки…") : "⚠️ " + a("У клиента нет запланированных тренировок")) +
          '</span><button class="btn" data-a="clgenm" data-x="' +
          y(t) +
          '">' +
          a("Запланировать") +
          "</button></div>"),
      (l +=
        Fo([
          [
            "cloff",
            '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
            a("Начать с клиентом"),
            a("офлайн-тренировка"),
            1,
          ],
          ["clqtrain", Rt.c_spark, a("Программа тренировок"), a("Million или сами")],
          ["clplan", Rt.c_wk, a("Тренировка"), a("на день")],
          [
            "clwell",
            '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/><path d="M7.5 12.5h2.6l1.4-2.4 2 4 1.3-1.6h1.7"/></svg>',
            a("Оценка состояния"),
            (x => (x ? E(x.d).replace(/^[^,]*, /, "") + " · " + WF1(WIx(x.a)) + "/10" : a("10 вопросов")))(
              WLast(t)
                .slice()
                .sort((p, q) => (p.d < q.d ? 1 : -1))[0],
            ),
          ],
          [
            "clplans",
            '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 12.5v4.5M9.8 14.8h4.4"/></svg>',
            a("Запланированные"),
            e.pl ? TrN(e.pl) : a("нет"),
          ],
          ["clrepsc", Rt.c_clip, a("Отчёты"), e.rp ? String(e.rp) : a("нет")],
        ]) +
        ZapC(t) +
        ru(t)));
  else if (i === "food") {
    const c = ((o.mp && o.mp.list) || []).find(u => I(u.who, t)),
      p = (c && c.t) || {},
      d = !!(c && [0, 1, 2, 3, 4, 5, 6].some(u => ea(c.d[u] || []).k > 0));
    l += Fo([
      ["clkbju", Rt.c_pie, a("КБЖУ"), +p.k ? et(p.k) + " " + a("ккал") : a("не задано")],
      ["clmenu2", Rt.food, a("Меню"), d ? a("составлено") : +p.k ? a("составить") : a("сначала КБЖУ")],
      ["clfood", Rt.c_cal, a("Съедено"), yn(t) ? a("календарь клиента") : a("нет доступа")],
    ]);
  } else
    i === "prog"
      ? (l +=
          Fo([
            ["clprog", Rt.c_prog, a("Прогресс"), a("веса, нагрузка")],
            ["clmeas", Rt.c_ruler, a("Замеры"), e.meas ? a("есть") : a("нет")],
            ["cllab", LbIc, a("Анализы"), a("кровь, гормоны")],
            ["clan", Rt.c_bars, a("Мета-анализ"), a("все данные и советы")],
            ["clhist", Rt.c_cal, a("История"), yn(t) ? (me(t) && me(t).h ? TrN(me(t).h.length) : a("все тренировки")) : a("нет доступа")],
          ]) + ai(t, "btn wide", "margin-top:10px"))
      : ((l +=
          '<div class="clpayin">' +
          du(t, 1) +
          '</div><h2 style="margin-top:18px">' +
          a("Другое") +
          "</h2>" +
          Fo([
            ["cledit", Rt.c_note, a("Имя и заметка"), e.note ? a("есть") : a("пусто")],
            [
              "clfmt",
              '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h15M15 4.5l4 4-4 4"/><path d="M20 15.5H5M9 11.5l-4 4 4 4"/></svg>',
              a("Формат"),
              a(s === "on" ? "онлайн" : "офлайн, в зале"),
              1,
            ],
          ])),
        (l +=
          (yn(t)
            ? '<p class="muted" style="margin:12px 0 8px;font-size:13px">🔗 ' +
              a("Клиент открыл доступ к прогрессу и питанию") +
              (me(t) ? " · " + a("обновлено ") + Sl(me(t).at) : "") +
              '</p><button class="bwrow" style="margin:0 0 8px" data-a="shnot" data-x="' +
              y(t) +
              '"><span>' +
              (Fe(t) && Fe(t).sno ? "🔕 " : "🔔 ") +
              a("Уведомления в Telegram") +
              ": <b>" +
              (Fe(t) && Fe(t).sno ? a("выкл.") : a("вкл.")) +
              '</b></span><span class="go">' +
              (Fe(t) && Fe(t).sno ? a("Включить") : a("Выключить")) +
              "</span></button>"
            : '<div class="kbnote" style="margin:12px 0 8px"><b>🔗 ' +
              a("Как увидеть историю клиента") +
              '</b><ol style="margin:8px 0 10px;padding-left:20px;font-size:14px;line-height:1.45"><li>' +
              a("Нажмите «Попросить доступ» и отправьте сообщение клиенту в Telegram.") +
              "</li><li>" +
              a("Клиент открывает ссылку и нажимает «Открыть доступ и отправить тренеру».") +
              "</li><li>" +
              a("Или клиент сам: в Million ⚙️ справа вверху → «🔗 Доступ тренера» → «Открыть».") +
              '</li></ol><p class="muted" style="margin:0 0 10px;font-size:13px">' +
              a("Без доступа Million не увидит, если клиент сам перенесёт тренировку.") +
              '</p><button class="btn primary wide" data-a="shask" data-x="' +
              y(t) +
              '">📩 ' +
              a("Попросить доступ") +
              "</button></div>") +
          ($i(t).length
            ? '<div class="kbnote" style="margin:12px 0 0"><p>🔗 ' +
              a("Похоже, это тот же человек, что и ") +
              $i(t)
                .map(c => "<b>" + y(c) + "</b>")
                .join(", ") +
              '.</p><button class="btn wide" data-a="clmerge" data-x="' +
              y(t) +
              '">🔗 ' +
              a("Объединить с другим клиентом") +
              "</button></div>"
            : "") +
          '<button class="btn wide cldelb' +
          (o.confirm === "cldel" + t ? " on" : "") +
          '" style="margin-top:16px" data-a="cldel" data-x="' +
          y(t) +
          '">' +
          (o.confirm === "cldel" + t ? a("Нажмите ещё раз — удалить клиента и все его данные") : "🗑 " + a("Удалить клиента")) +
          "</button>" +
          (o.confirm === "cldel" + t
            ? '<p class="note" style="text-align:center">' +
              a("Удалятся планы, отчёты, замеры и меню этого клиента. Отменить нельзя.") +
              "</p>"
            : "")));
  const r = {
    train: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    food: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.5 3.8-3.5 7v3H17"/>',
    prog: '<path d="M3.5 18l5.5-6.5 4 3.5 7.5-9"/><path d="M15.5 6h5v5"/>',
    other:
      '<path d="M12 2.5v19"/><path d="M16.6 6.6c-.8-1.4-2.5-2.3-4.6-2.3-2.7 0-4.6 1.4-4.6 3.4 0 4.6 9.3 2.5 9.3 7.3 0 2.1-2 3.7-4.8 3.7-2.3 0-4.2-1-5-2.6"/>',
  };
  return (
    '<div class="clwrap">' +
    l +
    '<nav class="clnav" aria-label="' +
    a("Разделы клиента") +
    '"><div class="tabbar-in">' +
    [
      ["train", a("Тренировки")],
      ["food", a("Питание")],
      ["prog", a("Прогресс")],
      ["lab", a("Анализы")],
      ["other", a("Оплата")],
    ]
      .map(
        ([c, p]) =>
          '<button class="tab" data-a="' +
          (c === "lab" ? "cllab" : "clsec") +
          '" data-x="' +
          (c === "lab" ? y(t) : c) +
          '"' +
          (i === c ? ' aria-current="page"' : "") +
          '><svg viewBox="0 0 24 24">' +
          (c === "lab" ? '<path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 9.5V3"/><path d="M7.5 14.5h9"/>' : r[c]) +
          "</svg><span>" +
          p +
          "</span></button>",
      )
      .join("") +
    "</div></nav>"
  );
}
function Gi(t) {
  return (
    '<i id="clcardmark" data-n="' +
    y(t) +
    '" data-list="pl" hidden></i><button class="link" data-a="clcard" data-x="' +
    y(t) +
    '" style="margin-bottom:6px">‹ ' +
    y(t) +
    '</button><h3 style="margin:0 0 4px">📅 ' +
    a("Запланированные тренировки") +
    '</h3><div class="btnrow" style="margin:8px 0 0"><button class="btn primary" data-a="clplan" data-x="' +
    y(t) +
    '">+ ' +
    a("Тренировка") +
    '</button><button class="btn" data-a="clgen" data-x="' +
    y(t) +
    '">' +
    a("Программа") +
    "</button></div>" +
    (ClR().some(c => c.n && !I(c.n, t)) && o.plans.some(p => I(p.who, t) && !p.done && p.date >= mt())
      ? '<button class="btn wide" style="margin-top:8px" data-a="pcpto" data-x="' +
        y(t) +
        '">📋 ' +
        a("Скопировать планы другому клиенту") +
        "</button>"
      : "") +
    au(t)
  );
}
function ru(t) {
  const e = new Date(),
    n = o.clcm || 0,
    s = new Date(e.getFullYear(), e.getMonth() + n, 1),
    i = s.getMonth(),
    l = q(s).slice(0, 7),
    r = mt(),
    c = dt(s, -((s.getDay() + 6) % 7)),
    p = new Map(),
    d = v => (p.has(v) || p.set(v, { r: null, p: null, miss: 0 }), p.get(v));
  for (const v of o.reps) I(Qt(v), t) && v.d && v.d.slice(0, 7) === l && (d(v.d).r = v);
  for (const v of o.plans)
    if (I(v.who, t) && v.date && v.date.slice(0, 7) === l) {
      const x = d(v.date);
      v.done || ((x.p = v), (v.st === "miss" || v.date < r) && (x.miss = 1));
    }
  let u = 0,
    h = 0,
    m = 0;
  for (const [v, x] of p) x.r ? u++ : x.miss ? h++ : x.p && m++;
  let f = s.toLocaleDateString(ia, { month: "long", year: "numeric" });
  f = f.charAt(0).toUpperCase() + f.slice(1);
  let b =
    '<div class="h2row" style="margin-top:16px"><h2>' +
    a("Календарь") +
    '</h2></div><div class="week"><div class="week-head"><button data-a="clcm" data-x="-1" aria-label="' +
    a("Предыдущий месяц") +
    '">‹</button><div><b>' +
    f +
    "</b><small>" +
    (n ? '<span data-a="clcm" data-x="0" style="color:var(--accent);cursor:pointer">' + a("К сегодня") + "</span>" : a("Этот месяц")) +
    '</small></div><button data-a="clcm" data-x="1" aria-label="' +
    a("Следующий месяц") +
    '">›</button></div><div class="mgrid">' +
    le.map(v => '<span class="wh">' + v + "</span>").join("");
  for (let v = 0; v < 42; v++) {
    const x = dt(c, v);
    if (v >= 35 && x.getMonth() !== i) break;
    const M = q(x),
      _ = x.getMonth() === i,
      j = p.get(M),
      N = j && j.r ? ' data-a="ropen" data-x="' + y(j.r.id) + '"' : j && j.p ? ' data-a="pview" data-x="' + y(j.p.id) + '"' : "";
    b +=
      '<button class="mday' +
      (_ ? "" : " out") +
      (M === r ? " today" : "") +
      (M < r && !j ? " past" : "") +
      '" data-d="' +
      M +
      '"' +
      N +
      (N ? "" : ' tabindex="-1"') +
      ">" +
      x.getDate() +
      '<span class="dots">' +
      (j && j.r ? '<i class="ck">✓</i>' : j && j.miss ? '<i class="xk">✕</i>' : j && j.p ? '<i class="pl"></i>' : "") +
      "</span></button>";
  }
  return (
    b +
    '</div><div class="mleg"><span><b style="color:var(--accent)">✓</b>' +
    a("выполнено") +
    '</span><span><b style="color:var(--danger,#FF5B47)">✕</b>' +
    a("не выполнено") +
    '</span><span><i style="background:transparent;box-shadow:inset 0 0 0 2px var(--accent)"></i>' +
    a("план") +
    '</span></div><div class="week-sum">' +
    a("Выполнено") +
    " <b>" +
    u +
    "</b> · " +
    a("пропущено") +
    " <b>" +
    h +
    "</b> · " +
    a("в плане") +
    " <b>" +
    m +
    "</b>" +
    (u + h ? " · " + a("посещаемость") + " <b>" + Math.round((100 * u) / (u + h)) + "%</b>" : "") +
    "</div>" +
    (m + h ? '<p class="muted cdhint">↔ ' + a("Зажмите день с планом и перетащите на другой день.") + "</p>" : "") +
    "</div>"
  );
}
function cu(t, e, n) {
  const s = dt(z(t.until), -3),
    i = e && e.s,
    l = t.left;
  let r;
  return (
    n.cls === "warn" || n.cls === "bad"
      ? (r = a("Пора напомнить клиенту об оплате — он уже подсвечен в вашем списке."))
      : (r =
          a("Напоминание об оплате: ") +
          "<b>" +
          R(s) +
          "</b>" +
          (i && l > 2 ? a(" или раньше — когда останется 2 занятия (ещё ") + TrN(l - 2) + ")" : "") +
          ". " +
          a("В этот момент Million подсветит клиента в списке и на карточке.")),
    '<div class="kbnote" style="margin:10px 0 0"><p>🔔 ' +
      r +
      '</p><p class="muted" style="margin:6px 0 0;font-size:13px">' +
      a("Клиенту сообщение отправляете вы кнопкой «Напомнить» — Million сам клиенту не пишет.") +
      "</p></div>"
  );
}
function du(t, e) {
  const s = Po(t),
    n0 = Ui(t),
    n = n0 && n0.bk && s.none ? null : n0,
    i = n && (fa(t).find(p => p.id === n.pk) || { n: n.pn || "", s: 0, price: 0 }),
    /* booking: the last payment may belong to the other membership than the one drawn here */
    ot = n && n.bk && n.hist && n.hist[0] && n.hist[0][5] && !n.hist[0][5].s !== (n.tot === 0),
    l = i && { n: i.n, s: Ki(n, i), price: ot ? 0 : (n.hist && n.hist[0] && n.hist[0][1]) || i.price },
    r = l && l.s ? l.s - n.left : 0;
  let c = e
    ? ""
    : '<button class="link" data-a="clcard" data-x="' +
      y(t) +
      '" style="margin-bottom:6px">‹ ' +
      y(t) +
      '</button><h3 style="margin:0 0 10px">💳 ' +
      a("Оплата") +
      "</h3>";
  return (
    n
      ? (c +=
          '<div class="paycard ' +
          s.cls +
          '"><div class="eyebrow">' +
          a("Абонемент") +
          '</div><h3 style="margin:4px 0 8px">' +
          y(s.l ? s.l[0] : n.bk && n.tot === 0 ? a("Без лимита занятий") : ot ? ZapN(n.tot) : iu(n, i)) +
          "</h3>" +
          (s.l ? '<p class="zapnx">' + y(s.l[1]) + "</p>" : "") +
          (l.s
            ? '<div class="row" style="display:flex;justify-content:space-between"><span class="muted">' +
              a("Использовано ") +
              Math.max(0, r) +
              " " +
              a("из") +
              " " +
              l.s +
              '</span><b class="pst ' +
              s.cls +
              '">' +
              (n.left < 0 ? a("долг ") + -n.left : a("осталось ") + n.left) +
              '</b></div><div class="mbar big"><i style="width:' +
              Math.min(100, Math.max(0, Math.round((100 * r) / l.s))) +
              '%"></i></div>'
            : "") +
          '<p class="muted" style="margin:8px 0 0">' +
          [
            n.from && !ot && a("Оплачено ") + R(z(n.from)),
            !s.l && (n.bk && !n.until ? a("без срока") : a("действует до ") + "<b>" + R(z(n.until)) + "</b>"),
            l.price && at(l.price) + " " + a("грн"),
          ]
            .filter(Boolean)
            .join(" · ") +
          "</p></div>")
      : (c +=
          '<div class="kbnote" style="margin:0 0 12px"><p>' +
          a(
            "Оплата этого клиента ещё не ведётся. Примите первую оплату — Million начнёт считать занятия и срок абонемента и напомнит, когда пора платить.",
          ) +
          "</p></div>"),
    (c += ZapWn(Fe(t))),
    n && ((s.nx || n).until || !n.bk) && (c += cu(s.nx || n, s.nx && s.nx !== n ? { s: 1 } : l, s)),
    (c +=
      '<div class="btnrow" style="margin-top:10px"><button class="btn primary" data-a="clpayadd" data-x="' +
      y(t) +
      '">+ ' +
      a("Принять оплату") +
      "</button>" +
      (n ? '<button class="btn" data-a="clpayrem" data-x="' + y(t) + '">🔔 ' + a("Напомнить") + "</button>" : "") +
      '</div><p class="note">' +
      a(
        "Каждая офлайн-тренировка с клиентом («Начать с клиентом») списывает одно занятие. Когда остаётся 2 занятия или 3 дня — Million подсвечивает клиента в списке.",
      ) +
      "</p>"),
    n0 &&
      n0.hist &&
      n0.hist.length &&
      (c +=
        '<h2 style="margin-top:16px">' +
        a("История оплат") +
        '</h2><div class="stack" style="gap:6px">' +
        n0.hist
          .map((p, d) => {
            const u = "pd" + d,
              h = o.confirm === u;
            return (
              '<div class="bwrow payrow' +
              (h ? " on" : "") +
              '"><span><b>' +
              at(p[1]) +
              " " +
              a("грн") +
              '</b><br><small class="muted">' +
              y(a(p[2])) +
              (p[3] ? " · " + y(a(p[3])) : "") +
              (p[4] ? " · " + a("до ") + R(z(p[4])) : "") +
              '</small></span><span class="muted">' +
              R(new Date(p[0])) +
              '</span><button class="paydel" data-a="clpaydel" data-x="' +
              y(t) +
              "|" +
              d +
              '" aria-label="' +
              a("Удалить оплату") +
              '">' +
              (h ? a("Удалить?") : "×") +
              "</button></div>"
            );
          })
          .join("") +
        '<p class="muted" style="margin:6px 2px 0;font-size:12.5px">' +
        a(
          "Ошиблись? Нажмите × у оплаты, затем ещё раз — запись удалится. Если удалить последнюю оплату, абонемент вернётся к прежнему состоянию.",
        ) +
        '</p></div><p class="muted" style="margin:8px 2px 0;font-size:13px">' +
        a("Всего: ") +
        "<b>" +
        at(n0.hist.reduce((p, d) => p + (+d[1] || 0), 0)) +
        " " +
        a("грн") +
        "</b></p>"),
    c
  );
}
function qi(t) {
  const e = Ui(t),
    n = fa(t),
    s = o._pk || (e && e.pk) || (n[1] || n[0]).id,
    i = n.find(l => l.id === s) || n[0];
  return (
    '<button class="link" data-a="clpay" data-x="' +
    y(t) +
    '" style="margin-bottom:6px">‹ ' +
    a("Оплата") +
    '</button><h3 style="margin:0 0 8px">+ ' +
    a("Принять оплату") +
    " · " +
    y(t) +
    '</h3><p class="muted" style="margin:0 0 10px;font-size:13.5px">' +
    a("Выберите абонемент — сумма подставится сама, её можно изменить. Срок и количество занятий обновятся сразу.") +
    '</p><div class="paypk">' +
    n
      .map(
        l =>
          '<button data-a="clpk" data-x="' +
          l.id +
          '" aria-pressed="' +
          (l.id === i.id) +
          '"><b>' +
          y(a(l.n)) +
          "</b><small>" +
          at(l.price) +
          " " +
          a("грн") +
          " · " +
          l.days +
          " " +
          a("дн.") +
          "</small></button>",
      )
      .join("") +
    "</div>" +
    (() => {
      const l = o._ps != null ? o._ps : i.s,
        r = o._pdy != null ? o._pdy : i.days,
        c = o._pd || mt(),
        p = o._pu || ZapTo(t, c, r, l);
      return (
        '<div class="fform payf" style="grid-template-columns:1fr 1fr;margin-top:12px"><label><span class="flabel">' +
        a("Тренировок") +
        '</span><input class="field" type="number" inputmode="numeric" min="0" max="999" id="pses" value="' +
        l +
        '"></label><label><span class="flabel">' +
        a("Дней") +
        '</span><input class="field" type="number" inputmode="numeric" min="1" max="999" id="pdays" value="' +
        r +
        '"></label></div><p class="muted" style="font-size:12.5px;margin:4px 2px 0">' +
        a("Количество тренировок и дней задаёте вы. 0 тренировок — без лимита занятий (например, онлайн-ведение).") +
        '</p><div class="fform payf" style="grid-template-columns:1fr 1fr;margin-top:12px"><label><span class="flabel">' +
        a("Дата оплаты") +
        '</span><input class="field" type="date" id="pdate" value="' +
        c +
        '" max="' +
        mt() +
        '"></label><label><span class="flabel">' +
        a("Действует до") +
        '</span><input class="field" type="date" id="puntil" value="' +
        p +
        '"></label></div><p class="muted" style="font-size:12.5px;margin:4px 2px 0">' +
        a(
          p !== q(dt(z(c), r)) && !o._puE
            ? "Срок считается с учётом текущего абонемента. Дату можно изменить."
            : "«Действует до» = дата оплаты + дни. Можно выбрать дату вручную — дни пересчитаются.",
        ) +
        "</p>"
      );
    })() +
    '<label class="flabel" for="psum" style="margin-top:12px">' +
    a("Сумма, грн") +
    '</label><input class="field" id="psum" inputmode="numeric" value="' +
    i.price +
    '" style="font:600 16px var(--body)"><span class="flabel" style="margin-top:12px;display:block">' +
    a("Способ") +
    '</span><div class="seg" style="grid-template-columns:repeat(3,1fr);margin-top:6px">' +
    ["Наличные", "Карта", "Перевод"]
      .map(
        l => '<button data-a="clpw" data-x="' + l + '" aria-pressed="' + ((o._pw || "Наличные") === l) + '"><b>' + a(l) + "</b></button>",
      )
      .join("") +
    "</div>" +
    (e && e.bk && e.z && e.z.n > 0 && i.s
      ? '<p class="note">' + a("Осталось ") + TrN(e.z.n) + ". " + a("Они прибавятся к новому абонементу.") + "</p>"
      : "") +
    (e && (e.bk && e.z ? e.z.n : e.left) < 0
      ? '<p class="note">' + a("Долг ") + -(e.bk && e.z ? e.z.n : e.left) + " " + a("трен. вычтется из нового абонемента.") + "</p>"
      : "") +
    '<button class="btn primary wide" style="margin-top:14px" data-a="clpaysave" data-x="' +
    y(t) +
    '">' +
    a("Сохранить оплату") +
    "</button>"
  );
}
function pu(t) {
  const e = mt(),
    n = o.plans
      .filter(s => I(s.who, t) && !s.done)
      .sort((s, i) => Math.abs(z(s.date) - z(e)) - Math.abs(z(i.date) - z(e)) || (s.date < i.date ? -1 : 1));
  return (
    '<button class="link" data-a="clcard" data-x="' +
    y(t) +
    '" style="margin-bottom:6px">‹ ' +
    y(t) +
    '</button><h3 style="margin:0 0 6px">▶︎ ' +
    a("Тренировка с клиентом") +
    " · " +
    y(t) +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:13.5px">' +
    a(
      "Вы тренируете клиента в зале и сами отмечаете подходы. После тренировки отчёт сохранится у клиента, а с абонемента спишется одно занятие.",
    ) +
    "</p>" +
    (n.length
      ? '<div class="stack" style="gap:8px">' +
        n
          .map(
            s =>
              '<button class="bwrow" data-a="cloffgo" data-x="' +
              y(s.id) +
              '"><span><b>' +
              y(s.name || a("Тренировка")) +
              '</b><br><small class="muted">' +
              E(s.date) +
              " · " +
              s.items.length +
              " " +
              a("упр.") +
              '</small></span><span class="go">▶︎</span></button>',
          )
          .join("") +
        "</div>"
      : '<p class="gnote">' + a("У клиента нет запланированных тренировок.") + "</p>") +
    '<button class="btn wide" style="margin-top:10px" data-a="cloffgo" data-x="">' +
    a("Пустая тренировка") +
    "</button>"
  );
}
const we = () => {
  try {
    return (ht && B.initDataUnsafe && B.initDataUnsafe.user && B.initDataUnsafe.user.first_name) || "";
  } catch {
    return "";
  }
};
function Js(t) {
  let e = 5381;
  for (let n = 0; n < t.length; n++) e = ((e << 5) + e + t.charCodeAt(n)) | 0;
  return (e >>> 0).toString(36);
}
function Yr(t) {
  let e = "";
  for (const n of t) e += String.fromCharCode(n);
  return btoa(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function uu(t) {
  for (t = t.replace(/-/g, "+").replace(/_/g, "/"); t.length % 4;) t += "=";
  const e = atob(t);
  return Uint8Array.from(e, n => n.charCodeAt(0));
}
async function Jr(t, e) {
  const n = e ? new DecompressionStream("deflate-raw") : new CompressionStream("deflate-raw");
  return new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(n)).arrayBuffer());
}
async function Zn(t) {
  const e = new TextEncoder().encode(JSON.stringify(t));
  if (typeof CompressionStream < "u")
    try {
      const n = await Jr(e, !1);
      if (n.length < e.length) return "z" + Yr(n);
    } catch {}
  return "j" + Yr(e);
}
async function Hn(t) {
  const e = uu(t.slice(1)),
    n = t[0] === "z" ? await Jr(e, !0) : e;
  return JSON.parse(new TextDecoder().decode(n));
}
