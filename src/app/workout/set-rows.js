function zp() {
  const t = new Map();
  for (const u of o.hist) for (const h of u.sets) h[3] || t.set(h[0], (t.get(h[0]) || 0) + 1);
  if (!t.size) return a('<div class="empty">Прогресс появится после первой завершённой тренировки.</div>');
  const e = [...t.entries()].sort((u, h) => h[1] - u[1]).map(u => u[0]);
  (o.sel == null || !t.has(o.sel)) && (o.sel = e[0]);
  const n = Cp(o.sel);
  let s = 0,
    i = 0,
    l = 0,
    r = 0;
  for (const u of n) ((l += u.n), (r += u.t), (i = Math.max(i, u.e)));
  for (const u of o.hist) for (const h of u.sets) h[0] === o.sel && !h[3] && (s = Math.max(s, h[1]));
  const c = String(o.pexq || "")
      .trim()
      .toLowerCase(),
    p = c ? e.filter(u => String(o.ex[u]).toLowerCase().includes(c)) : e;
  let d =
    cs() +
    '<div class="pexs"><input class="field" id="pexq" type="text" enterkeyhint="done" autocomplete="off" placeholder="🔍 ' +
    a("Найти упражнение") +
    '" value="' +
    y(o.pexq || "") +
    '">' +
    (c ? '<button class="link" data-a="pexclr">✕</button>' : "") +
    '</div><div class="pills" id="pexpills">' +
    (p.length
      ? p
          .map(u => '<button class="pill" data-a="sel" data-x="' + u + '" aria-pressed="' + (u === o.sel) + '">' + y(o.ex[u]) + "</button>")
          .join("")
      : '<span class="muted" style="padding:8px 4px;font-size:13px">' + a("Ничего не найдено") + "</span>") +
    '</div><div class="h2row"><h2>' +
    y(o.ex[o.sel]) +
    '</h2><button class="renb" data-a="ren" data-x="ex:' +
    o.sel +
    '">' +
    Fa +
    a("Переименовать") +
    '</button></div><div class="tiles"><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">Max</i><span class="num">' +
    Nt(s) +
    a("</span><small>макс. вес, ") +
    Z() +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">1RM</i><span class="num">' +
    at(Math.round(bt(i))) +
    a("</span><small>~1ПМ, ") +
    Z() +
    '</small></div><div class="tile wk"><i class="twm" aria-hidden="true" style="font-size:44px">Sets</i><span class="num">' +
    l +
    a("</span><small>рабочих подходов</small></div></div>") +
    '<div style="margin-top:10px">' +
    _r(n.map(u => Object.assign({}, u, { e: bt(u.e) }))) +
    "</div><h2>" +
    a("По тренировкам") +
    '</h2><p class="muted pwkh">' +
    a("Нажмите на тренировку, чтобы исправить подходы.") +
    '</p><div class="rows">';
  for (const u of [...n].reverse().slice(0, 8))
    d +=
      '<div class="row" role="button" tabindex="0" data-a="pwk" data-x="h:' +
      y(u.id) +
      ":" +
      o.sel +
      '"><span>' +
      R(u.d) +
      a('</span><span class="muted">лучший <span class="num" style="color:var(--fg)">') +
      Nt(u.best[1]) +
      "×" +
      u.best[2] +
      a('</span></span><span class="num">~1ПМ ') +
      at(Math.round(bt(u.e))) +
      " " +
      Z() +
      "</span></div>";
  return d + "</div>";
}
function _o(t) {
  if (Array.isArray(t.ss)) return t.ss.filter(n => Array.isArray(n) && n.length > 1);
  const e = [];
  return (
    Array.isArray(t.plan) &&
      t.plan.forEach((n, s) => {
        if (s > 0 && n.ss) {
          const i = e[e.length - 1];
          i && i[i.length - 1] === t.plan[s - 1].x ? i.push(n.x) : e.push([t.plan[s - 1].x, n.x]);
        }
      }),
    e
  );
}
function Rr(t, e, n) {
  const s = [];
  for (const i of t || []) {
    const l = [];
    for (const r of i)
      for (let c = 0; c < n; c++)
        if (e(c) === r) {
          l.push(c);
          break;
        }
    l.length > 1 && s.push(l);
  }
  return s;
}
function Ri(t, e, n) {
  const s = Math.max(0, ...t.map(r => r.length));
  let i = "",
    l = 0;
  for (let r = 0; r < s; r++) {
    const c = t.map(d => d[r]),
      p = n ? n(c[0]) : null;
    i +=
      '<div class="ssround"><span class="ssn">' +
      ++l +
      '</span><div class="ssrc">' +
      c.map(d => (d ? e(d) : '<span class="ssgap">—</span>')).join('<b class="ssplus">+</b>') +
      "</div>" +
      (p != null ? "<s>" + St(p) + "</s>" : "") +
      "</div>";
  }
  return '<div class="ssrows" style="padding:0">' + i + "</div>";
}
const Dr = (t, e) =>
  '<h3 style="line-height:1.3"><span class="sst"><i class="chn">⛓</i> ' +
  SsN(t.length) +
  (e ? " " + e : "") +
  "</span><br>" +
  t.map(y).join(' <span class="ssplus">+</span> ') +
  "</h3>";
function ps(t, e) {
  const n = ye(t.sets, t.bw),
    s = Qn(t.sets),
    i = Wt(t.sets),
    l = Le([...i.values()]);
  let r =
    '<div class="eyebrow">' +
    (e || new Date(t.s).toLocaleDateString(ia, { weekday: "long", day: "numeric", month: "long" })) +
    '</div><button class="wtitle' +
    (t.pname ? "" : " empty") +
    '" style="margin:6px 0 0" data-a="ren" data-x="w:' +
    y(t.id) +
    '">' +
    (t.pname ? y(t.pname) : a("Добавить название тренировки")) +
    Fa +
    '</button><div style="height:12px"></div><div class="tiles two"><div class="tile"><span class="num">' +
    Mt((t.e || t.s) - t.s) +
    a("</span><small>время тренировки</small></div>") +
    '<div class="tile"><span class="num">' +
    (l ? St(l.avg) : "—") +
    "</span><small>" +
    (l ? a("средний отдых · всего ") + Mt(l.tot * 1e3) : a("отдых не записан")) +
    "</small></div>" +
    (ca(t) != null
      ? '<div class="tile"><span class="num">≈' + at(ca(t)) + a("</span><small>ккал (оценка)</small></div>")
      : a(
          '<button class="tile" style="text-align:left" data-a="cal"><span class="num">—</span><small>ккал: укажите свой вес</small></button>',
        )) +
    '<div class="tile"><span class="num">' +
    oe(n.t) +
    " " +
    Z() +
    "</span><small>" +
    a("общий тоннаж") +
    " · " +
    n.n +
    a(" рабочих подходов · ") +
    s.size +
    a(" упр.") +
    '</small></div></div><div class="stack" style="margin-top:12px">';
  const c = _o(t)
    .map(d => d.filter(u => s.has(u)))
    .filter(d => d.length > 1);
  let p = 0;
  for (const [d, u] of s) {
    const h = c.find(b => b.includes(d));
    if (h) {
      if (h[0] !== d) continue;
      const b = String.fromCharCode(65 + p++),
        SL = SsJ(h, t.rj),
        v = SL.map(M => M.flatMap(_ => s.get(_) || [])),
        x = h.reduce((M, _) => M + ye(s.get(_) || []).n, 0);
      r +=
        '<div class="det-ex ssdet">' +
        Dr(
          SL.map(M => M.map(_ => o.ex[_] || "?").join(" → ")),
          b,
        ) +
        Ri(
          v,
          M =>
            '<span class="chip' +
            (M[3] === 2 ? " lu" : M[3] ? " wu" : "") +
            '">' +
            (M[3] ? "<i>" + (M[3] === 2 ? a("П") : a("Р")) + "</i>" : "") +
            CwL(M[1]) +
            "<b>×</b>" +
            M[2] +
            "</span>",
          M => i.get(M),
        ) +
        h
          .map(M => {
            const _ = ki(s.get(M) || []),
              j = zn(t.pc && t.pc[M], "coach") + zn(t.notes && t.notes[M], "me");
            return _ || j ? '<div class="ssmnote"><b>' + y(o.ex[M] || "?") + "</b>" + j + _ + "</div>" : "";
          })
          .join("") +
        ge(v, i, t.bw) +
        "</div>";
      continue;
    }
    if (ce(o.ex[d])) {
      r +=
        '<div class="det-ex"><div class="plan-h"><h3>❤️ ' +
        y(o.ex[d] || "?") +
        '</h3><span class="meta done" style="white-space:nowrap">✓ ' +
        a("Кардио выполнено") +
        "</span></div>" +
        zn(t.pc && t.pc[d], "coach") +
        zn(t.notes && t.notes[d], "me") +
        "</div>";
      continue;
    }
    const m = ye(u),
      f = Le(u.map(b => i.get(b)));
    r +=
      '<div class="det-ex"><h3 style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span>' +
      y(o.ex[d] || "?") +
      "</span>" +
      ri(o.ex[d]) +
      '<button class="renb" style="padding:0" data-a="ren" data-x="ex:' +
      d +
      ":w:" +
      y(t.id) +
      '" aria-label="' +
      a("Переименовать упражнение") +
      '">' +
      Fa +
      "</button></h3>" +
      zn(t.pc && t.pc[d], "coach") +
      '<div class="sets">' +
      dr(u, i, 0, (t.plan && (t.plan.find(b => b.x === d) || {}).s) || null) +
      "</div>" +
      ki(u) +
      zn(t.notes && t.notes[d], "me") +
      ne(u, i, t.bw) +
      "</div>";
  }
  return (
    l && (r += a('<p class="note">Время рядом с подходом: сколько длился отдых перед ним.</p>')),
    (r += "</div>"),
    t.man &&
      !e &&
      (r +=
        '<div class="kbnote" style="margin:14px 0 0"><p>✓ ' +
        a("Отмечено выполненным вручную по плану.") +
        '</p><button class="link" data-a="wkunmark" data-x="' +
        y(t.id) +
        '">✕ ' +
        a("Отметить как не выполнено") +
        "</button></div>"),
    t.from &&
      (r +=
        '<button class="btn primary wide" style="margin-top:16px" data-a="report" data-x="' +
        y(t.id) +
        a('">Отправить отчёт тренеру</button>')),
    !e &&
      !o.act &&
      (r +=
        '<button class="btn primary wide" style="margin-top:16px" data-a="wkmove" data-x="' +
        y(t.id) +
        '">🔁 ' +
        a("Перенести на следующую неделю") +
        '</button><p class="muted" style="margin:6px 2px 0;font-size:13px">' +
        a("Создастся план на ") +
        E(np(t)) +
        a(" с теми же упражнениями, подходами, весами и комментариями. Его можно изменить.") +
        "</p>"),
    e
      ? (r += a('<button class="btn primary wide" style="margin-top:16px" data-a="close">Готово</button>'))
      : (r +=
          '<button class="btn danger wide" style="margin-top:16px" data-a="delwk" data-x="' +
          y(t.id) +
          '">' +
          (o.confirm === "del" + t.id ? a("Нажмите ещё раз, чтобы удалить") : a("Удалить тренировку")) +
          "</button>"),
    r
  );
}
function Co(t) {
  if (!Array.isArray(t.s)) {
    const e = Math.max(1, t.sets || 3);
    ((t.s = Array.from({ length: e }, () => [t.w || 0, t.reps || 10])), delete t.sets, delete t.reps, delete t.w);
  }
  return t;
}
const Up = t => {
    if (Q === "en") return t === 1 ? "rep" : "reps";
    const e = t % 10,
      n = t % 100;
    return e === 1 && n !== 11 ? a("повторение") : e >= 2 && e <= 4 && (n < 12 || n > 14) ? a("повторения") : a("повторений");
  },
  ce = t => /^(кардио|кардіо|cardio)\s*:/i.test(String(t || "").trim()),
  Di = t =>
    /собственным весом|власною вагою|bodyweight|сисси|сіссі|sissy|под столом|під столом|inverted row|y-t-w|супермен|superman|мёртвый жук|мертвий жук|dead bug|нордич|nordic|підтяг|подтяг|pull-?up|chin-?up|віджим|отжим|push-?up|планк|стульчик|стільчик|wall sit|plank|прес|пресс|crunch|скруч|гіперекст|гиперэкст|hyperext|бурпі|бёрпи|берпи|burpee|скелелаз|альпинист|climber|підйом(и)? ніг|подъём(ы)? ног|leg raise/i.test(
      String(t || ""),
    );
function Vs(t, e, n, s, i) {
  const l = Yt;
  i ? (Yt = i) : n && Kt[n] && (Yt = Kt[n]);
  try {
    return Kp(t, e, n, s);
  } finally {
    Yt = l;
  }
}
function Kp(t, e, n, s) {
  e == null && (t = SoT(t));
  let i = 0;
  const l = Di(n);
  return (
    (!l && t.some(c => !(c[0] > 0))
      ? '<div class="nowt-h">⚖️ ' + a("Вес не указан — впишите рабочий вес через «Изменить»") + "</div>"
      : t.some(c => c[0] > 0)
        ? DbL(n)
        : "") +
    '<ol class="setlist">' +
    t
      .map(
        (c, p) =>
          '<li class="' +
          (e == null ? "" : p < e ? "pdone" : p === e ? "pnext" : "") +
          (c[2] === 2 ? " lu" : c[2] ? " wu" : "") +
          (s != null && e != null && p >= e ? ' ptap" data-a="apswu" data-x="' + s + ":" + p : "") +
          '"><span class="ord">' +
          (c[2] === 2 ? a("Подводящий") + "</span>" : c[2] ? a("Разминка") + "</span>" : a("Рабочий подход") + " " + ++i + "</span>") +
          '<span class="val">' +
          (c[0] > 0
            ? Nt(c[0]) + " " + Z()
            : l
              ? '<span class="nowt">' + a("свой вес") + "</span>"
              : '<span class="nowt">— ' + Z() + "</span>") +
          " · " +
          Ys(c) +
          " " +
          Up(c[4] > 0 ? c[4] : c[1]) +
          (c[0] > 0 && WLb(WR(c[0])) ? '<small class="vlb">' + WLb(WR(c[0])) + "</small>" : "") +
          "</span>" +
          (c[3] ? '<span class="cm">' + y(c[3]) + "</span>" : "") +
          "</li>",
      )
      .join("") +
    "</ol>"
  );
}
const zn = (t, e) =>
    t
      ? '<div class="' +
        (e === "me" ? "mynote" : "coachnote") +
        '"><b>' +
        a(e === "me" ? "Ваша заметка" : "Комментарий тренера") +
        "</b>" +
        y(t) +
        "</div>"
      : "",
  Y = (t, e) =>
    String(t || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, e),
  Gp = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  Ys = t => (t[4] > 0 && t[4] !== t[1] ? Math.min(t[1], t[4]) + "–" + Math.max(t[1], t[4]) : String(t[1]));
function Br(t) {
  const e = Yt;
  Yt = IuP(t);
  try {
    return qp(t);
  } finally {
    Yt = e;
  }
}
function qp(t) {
  const e = SoT(t.s || []);
  if (!e.length) return "";
  if (e.every(s => s[0] === e[0][0] && s[1] === e[0][1] && (s[4] || 0) === (e[0][4] || 0)))
    return e.length + " × " + Ys(e[0]) + (e[0][0] > 0 ? " · " + Nt(e[0][0]) + " " + Z() : "");
  const n = e.some(s => s[0] > 0);
  return e.map(s => (s[0] > 0 ? Nt(s[0]) + "×" : "") + Ys(s)).join(", ") + (n ? " " + Z() : a(" повт."));
}
function Wp(t) {
  const e = t._scope === "wu" ? "wu" : "work",
    n = t._pct != null ? t._pct : 5,
    s = t.items.reduce((i, l) => i + l.s.filter(r => r[2]).length, 0),
    h = (() => {
      try {
        return localStorage.getItem("tb_pcthide") === "1";
      } catch {
        return !1;
      }
    })();
  if (h)
    return '<button class="pct pct-h" data-a="pcthide"><b>' + a("Изменить веса на %") + "</b><span>" + a("Показать") + " ▾</span></button>";
  return (
    '<div class="pct"><div class="pct-h"><b>' +
    a("Изменить веса на %") +
    '</b><button class="link" data-a="pcthide">' +
    a("Свернуть") +
    ' ▴</button></div><div class="wleg"><span><i style="background:#3DBE7A"></i>' +
    a("разминочный (Р)") +
    '</span><span><i style="background:#F2B233"></i>' +
    a("подводящий (П)") +
    '</span><span><i style="background:#FF5040"></i>' +
    a("рабочий") +
    '</span></div><div class="pct-row"><button data-a="ppctv" data-x="-1" aria-label="' +
    a("Меньше процентов") +
    '">−</button><label class="pct-in"><input id="ppct" inputmode="decimal" value="' +
    n +
    '" aria-label="' +
    a("Процент") +
    '"><span>%</span></label><button data-a="ppctv" data-x="1" aria-label="' +
    a("Больше процентов") +
    '">+</button></div><div class="seg two">' +
    [
      ["work", a("Рабочие")],
      ["wu", a("Разминочные")],
    ]
      .map(([i, l]) => '<button data-a="pscope" data-x="' + i + '" aria-pressed="' + (e === i) + '"><b>' + l + "</b></button>")
      .join("") +
    "</div>" +
    (e === "wu" && !s
      ? '<div class="pct-msg">' +
        a("В плане нет разминочных подходов. Нажмите на номер подхода, чтобы отметить его как разминочный.") +
        "</div>"
      : "") +
    '<div class="btnrow"><button class="btn" data-a="papply" data-x="-1">− ' +
    at(n) +
    '%</button><button class="btn primary" data-a="papply" data-x="1">+ ' +
    at(n) +
    "%</button></div>" +
    (t._msg ? '<div class="pct-msg">' + t._msg + "</div>" : "") +
    (t._undo ? '<button class="link" style="text-align:left" data-a="pundo">' + a("Отменить изменение") + "</button>" : "") +
    '<div class="pct-msg">' +
    a(
      "Веса округляются до шага каждого упражнения. Нажмите на номер подхода: первое нажатие — разминочный (Р), второе — подводящий (П), третье — снова рабочий.",
    ) +
    "</div></div>"
  );
}
function Vp(t) {
  return (
    '<div class="taphint">' +
    a(t ? "Нажмите на подход в плане:" : "Нажмите на номер подхода:") +
    '<span><i style="background:#3DBE7A;color:#06210f">' +
    a("Р") +
    "</i>" +
    a("1 раз — разминка") +
    '</span><span><i style="background:#F2B233;color:#1a1300">' +
    a("П") +
    "</i>" +
    a("2 раза — подводящий") +
    '</span><span><i style="background:#FF5040;color:#fff">1</i>' +
    a("3 раза — рабочий") +
    "</span>" +
    (t
      ? ""
      : '<span class="rnghint">↔ ' +
        a("Диапазон повторений: впишите 12,15 → 12–15") +
        '</span><span class="rnghint">↓ ' +
        a("Вес рабочего подхода переходит на следующие с таким же весом") +
        '</span><span class="rnghint">→ ' +
        a("Смахните вправо — добавить подход") +
        '</span><span class="rnghint">← ' +
        a("Смахните влево — удалить подход") +
        "</span>") +
    "</div>"
  );
}
const Nr = t => (t > 0 ? String(qt() ? Math.round(bt(t) * 2) / 2 : Fn(bt(t))) : "");
function Yp(t, e, n, s) {
  const i = (m, f, b, v, x) =>
      '<div class="mini"><button data-a="pst" data-x="' +
      t +
      ":" +
      e +
      ":" +
      m +
      ':-1" aria-label="' +
      x +
      a(', меньше">−</button><div><input class="mi' + (String(f).includes("–") ? " rng" : "") + '" data-pi="') +
      t +
      '" data-pj="' +
      e +
      '" data-pf="' +
      m +
      '" inputmode="' +
      v +
      '" value="' +
      f +
      '" style="width:' +
      (Math.max(1, String(f).length) + 0.7) +
      'ch"' +
      (m === "w" ? ' placeholder="—"' : "") +
      a(' aria-label="Подход ') +
      (e + 1) +
      ", " +
      x +
      '"><small>' +
      b +
      "</small>" +
      (m === "w" ? '<i class="wlb" aria-hidden="true">' + WLb(f) + "</i>" : "") +
      '</div><button data-a="pst" data-x="' +
      t +
      ":" +
      e +
      ":" +
      m +
      ':1" aria-label="' +
      x +
      a(', больше">+</button></div>'),
    l = o.pe.items[t],
    r = l.s.slice(0, e + 1).filter(m => !m[2]).length,
    c = e > 0 ? l.s[e - 1] : null,
    p = m => (m === 2 ? "lu" : m ? "wu" : "wk"),
    d = p(n[2]),
    u = c ? p(c[2]) : null;
  return (
    (d !== u && (d !== "wk" || l.s.some(m => m[2]))
      ? '<div class="scap ' + d + '">' + a(d === "wu" ? "Разминка" : d === "lu" ? "Подводящие подходы" : "Рабочие подходы") + "</div>"
      : "") +
    '<div class="srow pe2 ' +
    d +
    '" data-sw="' +
    t +
    ":" +
    e +
    '" data-swa="psdel" data-swr="psdup"><button class="snb' +
    (n[2] === 2 ? " lu" : n[2] ? " wu" : "") +
    '" data-a="pswu" data-x="' +
    t +
    ":" +
    e +
    '" aria-pressed="' +
    !!n[2] +
    '" aria-label="' +
    (n[2] === 2
      ? a("Подводящий подход: нажмите, чтобы сделать рабочим")
      : n[2]
        ? a("Разминочный подход: нажмите, чтобы сделать подводящим")
        : a("Рабочий подход: нажмите, чтобы сделать разминочным")) +
    '">' +
    (n[2] === 2 ? a("П") : n[2] ? a("Р") : r) +
    "</button>" +
    i("w", Nr(n[0]), Z(), "decimal", a("вес")) +
    i("r", Ys(n), a("повт."), "decimal", a("повторы")) +
    '<button class="scm' +
    (n[3] ? " on" : "") +
    '" data-a="pscm" data-x="' +
    t +
    ":" +
    e +
    '" aria-label="' +
    a("Комментарий к подходу") +
    '">' +
    Gp +
    '</button><button class="sdel" data-a="psdel" data-x="' +
    t +
    ":" +
    e +
    a('" aria-label="Удалить подход ') +
    (e + 1) +
    '">×</button></div>' +
    (n[3] != null && n[3] !== void 0 && (n[3] || o.pe._oc === t + ":" + e)
      ? '<input class="cin sm" data-pi="' +
        t +
        '" data-pj="' +
        e +
        '" data-pc="set" maxlength="120" value="' +
        y(n[3] || "") +
        '" placeholder="' +
        a("Например: пауза внизу, до отказа") +
        '" aria-label="' +
        a("Комментарий к подходу") +
        " " +
        (e + 1) +
        '">'
      : "")
  );
}
const Jp = t =>
  o.plans
    .filter(
      e => e.id !== t.id && !e.done && (t.who ? I(e.who, t.who) : !e.who) && Math.round(Math.abs(z(e.date) - z(t.date)) / 864e5) <= 21,
    )
    .sort((e, n) => (e.date < n.date ? -1 : 1));
function Xp(t) {
  const e = Jp(t);
  return (
    "<h3>⇄ " +
    a("Поменять местами тренировки") +
    '</h3><p class="muted" style="margin:6px 0 12px;font-size:14px">' +
    (t.who ? y(t.who) + " · " : "") +
    La(t.date) +
    " · «" +
    y(t.name || a("Тренировка")) +
    "»</p>" +
    (e.length
      ? '<p class="flabel">' +
        a("Выберите тренировку, с которой поменять дни:") +
        '</p><div class="rows swaplist">' +
        e
          .map(
            n =>
              '<button class="row" data-a="pswapgo" data-x="' +
              y(n.id) +
              '"><span><b>' +
              E(n.date) +
              '</b></span><span class="muted" style="flex:1;text-align:left;margin-left:10px">' +
              y(n.name || a("Тренировка")) +
              '</span><span class="go">⇄</span></button>',
          )
          .join("") +
        "</div>"
      : '<p class="muted">' + a("Других тренировок рядом нет.") + "</p>") +
    '<label style="display:block;margin-top:16px"><span class="flabel">' +
    a("Или перенести на другой день") +
    '</span><div class="newex"><input type="date" id="pswapd" value="' +
    t.date +
    '"><button class="btn" data-a="pmovego">' +
    a("Перенести") +
    '</button></div></label><div class="err" id="pswaperr"></div>'
  );
}
function PFx(t) {
  if (!t || !t.date || t.date > mt()) return null;
  const K = z =>
    String(z || "")
      .replace(/^(Тиж\.|Нед\.|Wk) \d+ · /, "")
      .trim()
      .toLowerCase();
  if (t.who != null) {
    if (!String(t.who).trim()) return null;
    const r =
      (t.done && o.reps.find(x => x.id === t.done)) ||
      o.reps.find(x => x.pid && x.pid === t.id) ||
      o.reps.find(x => x.d === t.date && I(Qt(x), t.who));
    if (!r || !Array.isArray(r.e)) return null;
    return {
      id: r.id,
      items: r.e
        .filter(e => Array.isArray(e))
        .map(e => ({
          n: String(e[0] || "?"),
          s: (Array.isArray(e[1]) ? e[1] : []).map(d => {
            const c = [+d[0] || 0, +d[1] || 0, 0];
            typeof d[3] == "string" && d[3] && (c[3] = d[3]);
            return c;
          }),
        })),
    };
  }
  const W = o.hist.filter(w => q(w.s) === t.date && Array.isArray(w.sets)),
    m = i => t.items.filter(x => i.sets.some(z => z[0] === x.x)).length,
    w =
      W.find(i => K(t.name) && K(i.pname) === K(t.name)) ||
      W.filter(i => m(i) > 0 && m(i) * 2 >= t.items.length).sort((a, b) => m(b) - m(a))[0];
  if (!w) return null;
  const X = [...Qn(w.sets).keys()];
  for (const i of t.items) X.includes(i.x) || X.push(i.x);
  return {
    id: w.id,
    items: X.map(x => ({
      n: o.ex[x] || "?",
      u: w.pu && w.pu[x],
      s: w.sets
        .filter(z => z[0] === x)
        .map(z => {
          const c = [z[1], z[2], z[3] === 2 ? 2 : z[3] ? 1 : 0];
          z[5] && (c[3] = z[5]);
          return c;
        }),
    })),
  };
}
function PFl(F) {
  return (
    '<ol class="plan-list">' +
    F.items
      .map((h, m) => {
        const cd = ce(h.n);
        return (
          "<li><b>" +
          (cd ? "❤️ " : m + 1 + ". ") +
          y(h.n) +
          "</b>" +
          ri(h.n) +
          (cd
            ? ""
            : h.s.length
              ? Vs(h.s, null, h.n, void 0, h.u || o.unit || "kg").replace(/<div class="nowt-h">[^]*?<\/div>/, "")
              : '<p class="muted" style="margin:6px 0 0;color:var(--danger,#FF5B47)">✕ ' + a("не выполнено") + "</p>") +
          "</li>"
        );
      })
      .join("") +
    "</ol>"
  );
}
function HUr(t) {
  const d = z(t.date),
    O = o.pOpen.has(t.id),
    m = /^((?:Wk|Тиж\.|Нед\.) \d+) · (.+)$/.exec(t.name || ""),
    M = d.getMonth() !== z(mt()).getMonth() ? " · " + ie[d.getMonth()] : "",
    sub = (m ? m[1] + " · " : "") + t.items.length + " " + a("упр.") + M;
  return (
    '<div class="hupi' +
    (O ? " on" : "") +
    '"><button class="hupr" data-a="ptog" data-x="' +
    y(t.id) +
    '" aria-expanded="' +
    O +
    '"><span class="hupd"><small>' +
    So[d.getDay()] +
    "</small><b>" +
    d.getDate() +
    '</b></span><span class="hupm"><b>' +
    y(m ? m[2] : t.name || a("Тренировка")) +
    "</b><small>" +
    y(sub) +
    '</small></span><span class="hupc">▾</span></button>' +
    (O
      ? '<div class="hupx"><ol>' +
        t.items
          .map(
            h =>
              "<li><span>" +
              (ce(o.ex[h.x]) ? "❤️ " : "") +
              y(o.ex[h.x] || "?") +
              "</span>" +
              (ce(o.ex[h.x]) ? "" : "<small>" + h.s.length + a(" подх.") + "</small>") +
              "</li>",
          )
          .join("") +
        '</ol><div class="hupb"><button class="link" data-a="pswap" data-x="' +
        y(t.id) +
        '">⇄ ' +
        a("Поменять местами") +
        '</button><button class="link" data-a="pedit" data-x="' +
        y(t.id) +
        '">' +
        a("Изменить") +
        " →</button></div></div>"
      : "") +
    "</div>"
  );
}
function Da(t) {
  const e = mt(),
    n = t.date === e,
    s = t.date < e;
  let i = "";
  const F = t._early ? null : PFx(t),
    l = t.who
      ? a('Для: <span class="who">') +
        y(t.who) +
        "</span> · " +
        E(t.date) +
        (t.cmf ? ' · <span style="color:var(--accent)">' + a("Клиент перенёс с {d}").replace("{d}", E(t.cmf)) + "</span>" : "") +
        (F ? ' · <span style="color:var(--good)">✓ ' + a("Выполнено") + "</span>" : "")
      : F
        ? "✓ " + a("Выполнено") + " · " + E(t.date)
        : (n ? a("План на сегодня") : a(s ? "Пропущенный план · " : "План · ") + E(t.date)) +
          (t.from ? a(" · от тренера") + (t.from !== "-" ? " " + y(t.from) : "") : "");
  let r = "";
  if (!t._early && !F && (s || n) && !t.done && !(t.who == null && o.act)) {
    const h = t.st || ((s || n) && PRp(t) ? "done" : s ? "miss" : "");
    i =
      '<div class="pmark"><span>' +
      a("Отметка:") +
      '</span><button data-a="pmark" data-x="' +
      y(t.id) +
      ':1" aria-pressed="' +
      (h === "done") +
      '">✓ ' +
      a("Выполнено") +
      '</button><button class="no" data-a="pmark" data-x="' +
      y(t.id) +
      ':0" aria-pressed="' +
      (h === "miss") +
      '">✕ ' +
      a("Не выполнено") +
      "</button></div>";
  }
  t.who
    ? (r =
        '<div class="btnrow"><button class="btn primary' +
        (t.sent && t.chg ? " chgbtn" : "") +
        '" data-a="psend" data-x="' +
        y(t.id) +
        '">' +
        a(t.sent && !t.chg ? "Отправить ещё раз" : "Отправить") +
        '</button><button class="btn" data-a="pedit" data-x="' +
        y(t.id) +
        a('">Изменить</button></div>') +
        (t.done && o.reps.some(h => h.id === t.done)
          ? (() => {
              const h = gs(o.reps.find(m => m.id === t.done)).pct;
              return (
                '<button class="link" style="text-align:left;font-weight:700;color:var(--' +
                (h >= 100 ? "good" : "accent") +
                ')" data-a="ropen" data-x="' +
                y(t.done) +
                '">' +
                (h >= 100 ? "✓ " : "") +
                a("Отчёт получен · план выполнен на ") +
                h +
                a("% · открыть</button>")
              );
            })()
          : t.sent && t.chg
            ? '<div class="note chgnote">✏️ ' +
              (t.sid || t.wsid
                ? a("Изменено после отправки — изменения ещё не дошли до сервера. Проверьте интернет или нажмите «Отправить» ещё раз.")
                : a(
                    "Изменено после отправки — у клиента старая версия. Нажмите «Отправить» ещё раз: у клиента план на этот день заменится новым.",
                  )) +
              "</div>"
            : t.sent && t.auto
              ? '<div class="note pst ok" style="margin:0">✓ ' +
                a("Отправлено ") +
                R(t.sent) +
                " · " +
                a("изменения ") +
                R(t.auto) +
                a(" дойдут клиенту сами") +
                "</div>"
              : t.sent
                ? t.got
                  ? '<div class="note pst ok" style="margin:0">✓ ' + a("План доставлен {d}, ждём отчёт").replace("{d}", R(t.got)) + "</div>"
                  : +t.sent > 1e12
                    ? '<div class="note pst" style="margin:0">🔗 ' +
                      a("Ссылка создана {d} — план ещё не доставлен").replace("{d}", R(t.sent)) +
                      "</div>"
                    : '<div class="note pst ok" style="margin:0">✓ ' +
                      a("Отправлено ").trim() +
                      "</div>" /* 21.12: a plan restored from the server before this fix has sent:1 (showed «1 січ 1970») */
                : '<div class="note pst no" style="margin:0">○ ' + a("Ещё не отправлено клиенту — нажмите «Отправить»") + "</div>"))
    : (n || s || t._early) &&
      !F &&
      (r =
        '<button class="btn primary wide" data-a="pstart" data-x="' +
        y(t.id) +
        '">' +
        (t._early ? a("Начать сегодня") : a("Начать по плану")) +
        "</button>");
  const c = t.who && !o.pOpen.has(t.id),
    p = t.items.reduce((h, m) => h + m.s.length, 0),
    d = c
      ? '<div class="psum">' + t.items.length + " " + a("упр.") + " · " + p + a(" подх.") + "</div>"
      : F
        ? PFl(F)
        : '<ol class="plan-list">' +
          t.items
            .map(
              (h, m) =>
                "<li>" +
                Ni(t.items, m) +
                "<b>" +
                (ce(o.ex[h.x]) ? "❤️ " : m + 1 + ". ") +
                y(o.ex[h.x] || "?") +
                "</b>" +
                ri(o.ex[h.x]) +
                (h.c ? '<span class="cm">' + y(h.c) + "</span>" : "") +
                (ce(o.ex[h.x]) ? "" : Vs(h.s, null, o.ex[h.x], void 0, h.u || o.unit || "kg")) +
                "</li>",
            )
            .join("") +
          "</ol>",
    u = t.who
      ? '<button class="pfold" data-a="ptog" data-x="' +
        y(t.id) +
        '">' +
        (c ? a("Показать упражнения") + " ▾" : a("Свернуть") + " ▴") +
        "</button>"
      : "";
  return (
    '<div class="plan"><div class="plan-h"><div style="min-width:0"><div class="eyebrow">' +
    l +
    '</div><h3 style="margin-top:4px">' +
    y(t.name || a("Тренировка")) +
    '</h3></div><div class="phbtns">' +
    (t.done || F
      ? ""
      : '<button class="link pswapb" data-a="pswap" data-x="' + y(t.id) + '" aria-label="' + a("Поменять местами") + '">⇄</button>') +
    (t.who || F ? "" : '<button class="link" data-a="pedit" data-x="' + y(t.id) + a('">Изменить</button>')) +
    "</div></div>" +
    (t.who
      ? i + d + u + r
      : i +
        (r ? '<div style="margin:12px 0 4px">' + r + "</div>" : "") +
        d +
        (r
          ? '<p class="note" style="margin:14px 0 0">👆 ' +
            (t.from
              ? (As() || {}).tok
                ? a(
                    "Нажмите «Начать по плану». Доступ тренеру открыт — тренер получит отчёт автоматически, когда вы нажмёте «Завершить тренировку».",
                  )
                : a("Нажмите «Начать по плану» и отправьте отчёт тренеру после завершения тренировки.")
              : a("Начните тренировку: нажмите «Начать по плану» вверху — подходы будут записываться в историю.")) +
            "</p>"
          : "")) +
    "</div>"
  );
}
