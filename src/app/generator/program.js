function JuP(s, S, C) {
  const B = JuB[s] || {};
  for (let k = 0; k < 3; k++) {
    let ch = 0;
    for (const T of S) {
      const n = (B[T] || {})[C];
      n && n !== C && ((C = n), (ch = 1));
    }
    if (!ch) break;
  }
  return C;
}
function QuR(n, m) {
  return m || (n ? Object.assign({}, n, { e: n.e * 0.9, old: 1 }) : null);
}
function QuW(who, t) {
  const nm = String(t).toLowerCase(),
    c8 = q(dt(new Date(), -56));
  let n = null,
    m = null;
  for (const r of o.reps) {
    if (!r || !I(Qt(r), who) || !Array.isArray(r.e)) continue;
    for (const e of r.e) {
      if (ExK(e[0]) !== ExK(nm)) continue;
      for (const z of e[1] || []) {
        const w = +z[0] || 0,
          rp = +z[1] || 0;
        if (w > 0 && rp > 0 && rp <= 15) {
          const v = tn(w, rp);
          (!n || v > n.e) && (n = { w, r: rp, e: v, d: r.d });
          r.d >= c8 && (!m || v > m.e) && (m = { w, r: rp, e: v, d: r.d });
        }
      }
    }
  }
  return QuR(n, m);
}
function QuB(t) {
  const K = ExK(t),
    e = new Set();
  o.ex.forEach((s, i) => {
    (String(s).toLowerCase() === String(t).toLowerCase() || ExK(s) === K) && e.add(i);
  });
  if (!e.size) return null;
  const c8 = Date.now() - 4838400000;
  let n = null,
    m = null;
  for (const s of o.hist)
    for (const i of s.sets)
      if (e.has(i[0]) && !i[3] && i[1] > 0 && i[2] > 0 && i[2] <= 15) {
        const v = tn(i[1], i[2]);
        (!n || v > n.e) && (n = { w: i[1], r: i[2], e: v, d: q(new Date(s.s)) });
        s.s >= c8 && (!m || v > m.e) && (m = { w: i[1], r: i[2], e: v, d: q(new Date(s.s)) });
      }
  return QuR(n, m);
}
function WhyA(m, W) {
  if (!m) return "";
  const f = v => Nt(v) + " " + Z();
  if (m.h)
    return (
      a(m.cl ? "Лучший подход клиента" : "Ваш лучший подход") +
      ": " +
      f(m.h.w) +
      " × " +
      m.h.r +
      " (" +
      E(m.h.d) +
      ") → " +
      a("расчётный максимум на 1 повтор") +
      " ≈ " +
      f(Math.round(m.e)) +
      (m.h.old ? " (" + a("подходу больше 8 недель — после перерыва берём на 10 % меньше") + ")" : "") +
      ". " +
      a("Для") +
      " " +
      m.r +
      " " +
      a("повторов берём") +
      " " +
      Math.round(m.p * 100) +
      "% " +
      a("от максимума") +
      (m.o !== 1
        ? m.dl
          ? " · " + a("разгрузочная неделя")
          : " · " + a("прибавка недели") + " +" + Math.round((m.o - 1) * 1000) / 10 + "%"
        : "") +
      " → " +
      f(W) +
      ". " +
      (m.pr ? a("Прибавка недели меньше шага веса, поэтому вместо неё") + " +" + m.pr + " " + a("повт.") + ". " : "") +
      a("С таким весом должно оставаться 1–3 повтора в запасе.")
    );
  return (
    a(
      m.cl
        ? "В отчётах клиента этого упражнения пока нет. Пробный вес — по весу тела"
        : "С этим упражнением истории пока нет. Пробный вес — по весу тела",
    ) +
    (m.bw ? " (" + f(m.bw) + ")" : "") +
    ", " +
    a("полу и уровню") +
    ": " +
    f(W) +
    ". " +
    a("Уточните на 1-й тренировке: должно оставаться 2–3 повтора в запасе.")
  );
}
function WhyAll(L) {
  if (!L) return "";
  const op = o._why === "all";
  return (
    '<div class="wwall"><span class="wwhyb" data-a="wwhy" data-x="all" aria-expanded="' +
    op +
    '">⚖️ ' +
    a("Почему такие веса?") +
    "</span>" +
    (op ? '<div class="wwhyt">' + L + "</div>" : "") +
    "</div>"
  );
}
function GWhyA(d) {
  const S = new Set(),
    L = [];
  d.forEach(f =>
    f.items.forEach(b => {
      if (b.cardio || !b.why || b.orig || S.has(b.name)) return;
      const x = b.s.filter(M => !M[2]);
      if (!x.length || !(x[0][0] > 0)) return;
      S.add(b.name);
      let w = "";
      try {
        w = WhyA(b.why, x[0][0]);
      } catch {}
      w && L.push([b.name, w.split(/(?<=[.!?])\s+/).filter(Boolean)]);
    }),
  );
  if (!L.length) return "";
  const C = {};
  L.forEach(([, q]) => new Set(q).forEach(x => (C[x] = (C[x] || 0) + 1)));
  const R = new Map();
  L.forEach(([nm, q]) => {
    const sh = q.filter(x => C[x] > 1).join(" "),
      rs = q.filter(x => C[x] < 2).join(" ");
    R.has(sh) || R.set(sh, []);
    R.get(sh).push("<b>" + y(nm) + "</b>" + (rs ? ": " + y(rs) : ""));
  });
  return [...R].map(([sh, ls]) => (sh ? '<span class="wwg">' + y(sh) + "</span>" : "") + ls.join("<br>")).join("<br><br>");
}
const ks = t => At(t, 500, 6e4),
  cl = t => (t <= 5e3 ? 0 : t < 1e4 ? 1 : t < 15e3 ? 2 : 3),
  Zu = {
    stepslv(t) {
      const e = +t,
        n = o._calc;
      if (!n || !(e >= 0 && e < 4)) return;
      const s = String(nh[e]);
      n.steps = s;
      const i = w("#csteps");
      i && ((i.value = s), i.classList.remove("ferr"));
      const l = w("#steplv");
      l && (l.outerHTML = pl(Object.assign({}, n, { h: (w("#chgt") || {}).value || n.h })));
      try {
        Ue();
      } catch {}
      (CalX(), PcU());
      k("light");
    },
  },
  dl = [
    ["Сидячий образ жизни", "до 5 000 шагов (до 3,5 км) — минимум бытовой активности: дом, офис, транспорт."],
    [
      "Базовая норма для здоровья",
      "7 000–8 000 шагов (5–6 км) — снижает риски сердечно-сосудистых заболеваний и преждевременной смертности.",
    ],
    ["Активный образ жизни", "10 000–12 000 шагов (7–9 км) — хороший расход калорий, контроль веса, поддержание тонуса."],
    ["Высокая активность", "15 000–20 000 шагов (11–15 км) — люди, работающие на ногах, или те, кто целенаправленно гуляет по 2–3 часа."],
  ],
  th = (t, e) => (t * (+e >= 120 && +e <= 230 ? +e * 0.00415 : 0.72)) / 1e3;
function eh(t, e) {
  const n = t.wk || {},
    s = n.kn
      ? n.missed
        ? a("Неделя завершена не полностью: пропущено ") + TrN(n.missed) + "."
        : a("Завершённых тренировок пока мало.")
      : a("За последнюю неделю нет завершённых тренировок.");
  return (
    '<div class="cwarn"><b>⚠️ ' +
    a("Расчёт примерный") +
    "</b><p>" +
    s +
    " " +
    a(
      e
        ? "Million пока не знает, сколько калорий клиент сжигает на тренировке, поэтому расход взят по средним значениям."
        : "Million пока не знает, сколько калорий вы сжигаете на тренировке, поэтому расход взят по средним значениям.",
    ) +
    "</p><p><b>" +
    a("Чтобы расчёт был точнее:") +
    "</b></p><ol><li>" +
    a("Пройдите минимум одну полную тренировочную неделю — все запланированные тренировки.") +
    "</li><li>" +
    a("Отмечайте каждый подход выполненным ✓.") +
    "</li><li>" +
    a("Завершайте тренировку кнопкой «Завершить» — так Million узнает её длительность и посчитает сожжённые калории.") +
    '</li></ol><p class="muted">' +
    a("После этого нажмите «Рассчитать» ещё раз.") +
    "</p></div>"
  );
}
function pl(t) {
  const e = ks(t.steps);
  if (!e)
    return (
      '<div class="steplv" id="steplv"><span class="muted">' +
      a("Выберите активность или впишите шаги — активность и есть шаги за день.") +
      "</span>" +
      vc(-1) +
      "</div>"
    );
  const n = cl(e),
    s = th(e, t.h);
  return (
    '<div class="steplv" id="steplv"><b>👟 ' +
    a(dl[n][0]) +
    '</b><span class="muted">' +
    at(e) +
    " " +
    a("шагов") +
    " ≈ " +
    (Math.round(s * 10) / 10).toString().replace(".", Q === "en" ? "." : ",") +
    " " +
    a("км") +
    "</span><small>" +
    a(dl[n][1]) +
    "</small>" +
    vc(n) +
    '<small class="muted" style="display:block;margin-top:6px;font-size:12px">' +
    a(
      "Уровни шагов — по метаанализу 15 когорт (Paluch 2022). Калории от шагов — оценка Million: ≈0,5 ккал на кг веса на 1000 шагов сверх 3000, общий расход не выше 2,4 × базового обмена.",
    ) +
    "</small></div>"
  );
}
const nh = [4e3, 7500, 11e3, 17e3],
  vc = t =>
    '<div class="steps4">' +
    [a("Низкая"), a("Средняя"), a("Высокая"), a("Очень высокая")]
      .map(
        (e, n) =>
          '<button data-a="stepslv" data-x="' +
          n +
          '" aria-pressed="' +
          (n === t) +
          '"><b>' +
          e +
          "</b><small>" +
          ["≤5k", "7–8k", "10–12k", "15k+"][n] +
          "</small></button>",
      )
      .join("") +
    "</div>",
  xc = t => (ks(t.steps) ? cl(ks(t.steps)) : +t.act || 0),
  Ng = () => [a("Сидячая"), a("Умеренная"), a("Активная"), a("Очень активная")];
function kc(t, e, n) {
  const s = ks(e.steps);
  return (
    '<label style="display:block;margin-top:8px"><span class="flabel">' +
    a(n ? "Шагов в день" : "Шагов в день (необязательно)") +
    '</span><input class="field" id="' +
    t +
    '" inputmode="numeric" maxlength="6" value="' +
    y(e.steps || "") +
    '" placeholder="' +
    a("например, 8000") +
    '" style="font-size:16px"></label><span class="muted" style="font-size:12.5px;line-height:1.4;display:block;margin-top:4px">' +
    a(
      n
        ? "Обязательно. По шагам Million определяет уровень активности и расход калорий. Среднее за неделю покажет шагомер в телефоне."
        : "Шагомер в телефоне покажет среднее за неделю. Укажите — и расход посчитается точнее.",
    ) +
    "</span>"
  );
}
function Mc(t, e) {
  const n = Date.now() - 6048e5,
    s = q(new Date(n)),
    i = mt(),
    l = t
      ? o.reps.filter(u => I(Qt(u), t) && u.d >= s && u.d <= i).map(u => ({ min: u.m || 0, bw: e || 0, met: +(me(t) || {}).met || 5 }))
      : o.hist.filter(u => u.s >= n && u.e).map(u => ({ min: (u.e - u.s) / 6e4, bw: u.bw || o.bw || e || 0, met: u.met || o.met || 5 })),
    r = o.plans.filter(
      u => (t ? I(u.who, t) : !u.who) && !u.done && u.date >= s && u.date < i && !(u.items || []).every(h => ce(o.ex[h.x])),
    ).length,
    c = l.filter(u => u.min >= 10 && u.min <= 240 && u.bw > 0),
    p = c.reduce((u, h) => u + (h.met * h.bw * h.min) / 60, 0),
    d = c.reduce((u, h) => u + ((h.met - 1) * h.bw * h.min) / 60, 0);
  return {
    n: l.length,
    kn: c.length,
    missed: r,
    total: Math.round(p),
    net: Math.round(d),
    per: c.length ? Math.round(p / c.length) : 0,
    full: c.length > 0 && r === 0,
  };
}
function ul(t, e) {
  const n = Date.now() - 24192e5,
    s = t
      ? o.reps
          .filter(d => I(Qt(d), t) && z(d.d).getTime() >= n && d.m > 0)
          .map(d => ({ min: d.m, bw: e || 0, met: +(me(t) || {}).met || 5 }))
      : o.hist.filter(d => d.s >= n && d.e).map(d => ({ min: (d.e - d.s) / 6e4, bw: d.bw || o.bw || e || 0, met: d.met || o.met || 5 })),
    i = s.filter(d => d.min >= 10 && d.min <= 240),
    l = i.map(d => d.min),
    r = i.filter(d => d.bw > 0),
    c = r.length ? r.reduce((d, u) => d + (u.met * u.bw * u.min) / 60, 0) / r.length : 0,
    p = r.length ? r.reduce((d, u) => d + ((u.met - 1) * u.bw * u.min) / 60, 0) / r.length : 0;
  return {
    n: s.length,
    perWk: Math.round((s.length / 4) * 10) / 10,
    min: l.length ? Math.round(Math.min(150, Math.max(20, l.reduce((d, u) => d + u, 0) / l.length))) : 0,
    kc: Math.round(c),
    net: Math.round(p),
    kn: r.length,
  };
}
const hl = () => {
    const t = ul();
    return o.met <= 4 ? 0 : o.met <= 5.5 ? 1 : 2;
  },
  ah = [3.5, 5, 6.5];
function Sc(t) {
  const e = At(t.w, 30, 300),
    n = At(t.h, 100, 250),
    s = At(t.age, 10, 100);
  if (!e || !n || !s) return null;
  const i = 10 * e + 6.25 * n - 5 * s + (t.sex === "f" ? -161 : 5),
    l = ks(t.steps),
    r = l ? Math.max(0, l - 3e3) * e * 5e-4 : 0,
    c = 0,
    p = l ? r : i * [0, 0.1, 0.2, 0.3][+t.act || 0],
    d = ul(t._who, e),
    u = t.int != null && t.int !== "" ? +t.int : hl(),
    h = ah[u] || 5,
    m = d.kn >= 2,
    f = m && d.min ? d.min : 60,
    b = +t.tr || 0,
    v = m ? d.net * (h / (o.met || 5)) : (h - 1) * e * (f / 60),
    x = Math.round(m ? d.kc * (h / (o.met || 5)) : (h * e * f) / 60),
    M = Mc(t._who, e),
    _ = M.full,
    j = _ ? M.net / 7 : (b * v) / 7,
    N =
      ((+t.cardio || 0) * 4 * e * (25 / 60)) / 7 +
      (Math.min(30, Math.max(0, parseFloat(String(t.ch || 0).replace(",", ".")) || 0)) * 7 * e) / 7,
    U = Math.min(i * 2.4, i * 1.2 + p + j + N);
  return {
    w: e,
    h: n,
    a: s,
    bmr: i,
    neat: p,
    house: c,
    walk: r,
    train: j + N,
    tdee: U,
    st: l,
    it: u,
    min: f,
    tr: b,
    hs: d,
    real: m,
    per: x,
    wk: M,
    useWeek: _,
  };
}
function gl(t) {
  const e = At(t.w, 30, 300),
    n = At(t.h, 120, 230),
    s = At(t.age, 10, 90),
    i = e && n ? e / (n / 100) ** 2 : 0,
    l = t.goal === "mass" ? 0 : t.goal === "loss" ? 2 : t.goal === "recomp" ? 1 : Math.min(2, 7 - (+t.days || 3)),
    r = Sc({ sex: t.sex, w: t.w, h: t.h, age: t.age, act: t.act, steps: t.steps, tr: t.days, int: t.lvl, cardio: l, _who: t.who || null }),
    c = r ? r.bmr : 0,
    p = r ? r.tdee : 0,
    d = sd(t.goal, e, n, c, p),
    u = e
      ? Math.round(
          e * (t.goal === "dry" ? (t.sex === "f" ? 2.2 : 2.4) : t.goal === "recomp" ? (t.sex === "f" ? 2 : 2.2) : t.sex === "f" ? 1.8 : 2),
        )
      : 0,
    h = s ? Math.round(208 - 0.7 * s) : 0,
    m = t.health || [];
  return {
    w: e,
    h: n,
    a: s,
    bmi: i,
    kcal: d,
    prot: u,
    hr: h,
    z2: h ? [Math.round(h * 0.6), Math.round(h * 0.7)] : null,
    zh: h ? [Math.round(h * 0.8), Math.round(h * 0.88)] : null,
    lowImpact: i >= 30 || m.includes("knee") || m.includes("vein"),
    diab: m.includes("diab"),
    noHiit: m.includes("heart") || m.includes("vein") || i >= 32 || s >= 55 || t.lvl === 0,
    gentle: m.includes("heart") || s >= 55,
    young: s && s < 16,
  };
}
function Ac(t, e, n, s) {
  const i = t.home,
    l = e.lowImpact,
    r = bn[Q] ?? 0,
    c = JuP(
      i == 2 ? "b" : i ? "d" : "g",
      t.health || [],
      s === "hiit" ? "ch" : i ? (l || e.gentle ? "cwo" : "cst") : l ? (t.sex === "f" ? "ce" : "cb") : (t.sex === "f", "cw"),
    ),
    p = { mass: [15, 0], loss: [25, 40], dry: [20, 30], recomp: [15, 30] }[t.goal] || [15, 30],
    d = Math.floor(n / 2) * 5;
  let u = s === "after" ? p[0] + (t.goal === "mass" ? 0 : Math.min(10, d)) : p[1] + Math.min(15, d);
  e.gentle && (u = Math.min(u, 30));
  e.diab && s !== "hiit" && (u = Math.max(u, s === "after" ? 20 : 30));
  const h = s === "hiit" ? e.zh : e.z2,
    m = h ? h[0] + "–" + h[1] : "",
    f = [
      ["мин", "хв", "min"],
      ["пульс", "пульс", "heart rate"],
      ["зона 2, можно говорить", "зона 2, можна розмовляти", "zone 2, you can talk"],
      ["10 раундов: 30 с быстро / 90 с спокойно", "10 раундів: 30 с швидко / 90 с спокійно", "10 rounds: 30 s hard / 90 s easy"],
    ],
    b =
      s === "hiit"
        ? f[3][r] + (m ? " · " + f[1][r] + " " + m : "")
        : u + " " + f[0][r] + (m ? " · " + f[1][r] + " " + m : "") + " · " + f[2][r];
  return { k: c, name: il(c), s: [[0, 1]], c: b, cardio: 1 };
}
const GCP = new Set([
    "srdl",
    "rlun",
    "fsq",
    "psq",
    "bbi",
    "cgbp",
    "dip",
    "pndl",
    "gm",
    "tbar",
    "sq",
    "bp",
    "dl",
    "rdl",
    "row",
    "lp",
    "bss",
    "lun",
    "ht",
    "crow",
    "drow",
    "idb",
    "dbp",
    "cp",
    "smp",
    "dsp",
    "lat",
    "pull",
    "gs",
    "drdl",
    "stu",
    "smsq",
    "hsq",
    "smbp",
    "smi",
    "icp",
    "smohp",
    "mrow",
    "apul",
    "smrdl",
    "smlun",
  ]),
  GBX = {
    push: ["dbp", "idb", "cp"],
    pll: ["crow", "drow", "lat"],
    legs: ["bss", "ht", "lp"],
    up: ["idb", "pull", "crow"],
    lo: ["lp", "bss", "ht"],
    up2: ["bp", "row", "crow"],
    lo2: ["lp", "rdl", "ht"],
    fbA: ["dsp", "lat", "lp"],
    fbB: ["lp", "row", "bp"],
    fbC: ["ht", "pull", "dsp"],
    pushB: ["bp", "cp"],
    pullB: ["crow", "drow"],
    legsB: ["sq", "lp"],
  },
  GBG = {
    fbA: [
      ["lp", "cp", "smrdl", "mrow"],
      ["lc", "spd", "mlr", "mab", "scal"],
    ],
    fbB: [
      ["hsq", "lat", "smrdl", "mrow"],
      ["hyp", "pdk", "mbc", "mtri", "scal"],
    ],
    fbC: [
      ["smsq", "mrow", "smrdl", "lat"],
      ["le", "slc2", "rd", "mtri", "mab"],
    ],
    up: [
      ["cp", "lat", "mrow", "smp"],
      ["mlr", "mtri", "mbc", "rd"],
    ],
    lo: [
      ["lp", "smrdl", "hsq", "smsq"],
      ["le", "lc", "scal", "mab"],
    ],
    up2: [
      ["mrow", "smp", "lat", "cp"],
      ["pdk", "spd", "mbc", "mtri"],
    ],
    lo2: [
      ["hsq", "smlun", "smrdl", "lp"],
      ["slc2", "mht", "add", "scal"],
    ],
    push: [
      ["cp", "smi", "smp"],
      ["pdk", "mlr", "mtri", "tri"],
    ],
    pll: [
      ["lat", "mrow", "crow"],
      ["spd", "rd", "mbc", "cbc"],
    ],
    legs: [
      ["lp", "hsq", "smsq", "smrdl"],
      ["le", "lc", "scal", "mab"],
    ],
    pushB: [
      ["smi", "smp", "cp"],
      ["mlr", "pdk", "mtri", "tri"],
    ],
    pullB: [
      ["mrow", "lat", "crow"],
      ["spd", "rd", "cbc", "mbc"],
    ],
    legsB: [
      ["smrdl", "lp", "hsq"],
      ["lc", "mht", "abd", "scal"],
    ],
    wA: [
      ["smsq", "lp", "smrdl", "hsq"],
      ["mht", "abd", "lc", "scal"],
    ],
    wB: [
      ["lat", "cp", "mrow", "smp"],
      ["mlr", "rd", "mtri", "mbc"],
    ],
    wC: [
      ["smrdl", "lp", "hsq"],
      ["mht", "mkick", "abd", "hyp"],
    ],
    wD: [
      ["mrow", "smp", "lat"],
      ["spd", "mlr", "mtri", "mab"],
    ],
    wE: [
      ["lp", "smlun", "smrdl", "hsq"],
      ["le", "mht", "abd", "add"],
    ],
    wF1: [
      ["lp", "lat", "smrdl", "mrow"],
      ["mht", "abd", "mlr", "mab"],
    ],
    wF2: [
      ["smsq", "cp", "smrdl", "mrow"],
      ["lc", "mkick", "spd", "mab"],
    ],
    bmA: [
      ["lp", "cp"],
      ["lat", "lc", "mab"],
    ],
    bmB: [
      ["hsq", "mrow"],
      ["smp", "le", "pl"],
    ],
    bfA: [
      ["lp", "cp"],
      ["lat", "lc", "mab"],
    ],
    bfB: [
      ["smrdl", "mrow"],
      ["smp", "le", "mbc"],
    ],
    bfC: [
      ["hsq", "icp"],
      ["crow", "lc", "mtri"],
    ],
    bU1: [
      ["cp", "lat"],
      ["mrow", "mlr", "mbc"],
    ],
    bL1: [
      ["lp", "smrdl"],
      ["lc", "le", "mab"],
    ],
    bU2: [
      ["icp", "mrow"],
      ["smp", "rd", "mtri"],
    ],
    bL2: [
      ["hsq", "mht"],
      ["slc2", "scal", "pl"],
    ],
    bsU: [["cp"], ["lat", "mlr", "mtri"]],
    bsL: [["lp"], ["lc", "le", "mab"]],
    bsU2: [["mrow"], ["smp", "pdk", "mbc"]],
    bsL2: [["hsq"], ["smrdl", "le", "pl"]],
    bwA: [
      ["lp", "mht"],
      ["lat", "abd", "cp"],
    ],
    bwB: [
      ["smrdl", "gs"],
      ["crow", "mlr", "pl"],
    ],
    bwU: [
      ["lat", "mrow"],
      ["smp", "fp", "mab"],
    ],
    bwL1: [
      ["mht", "lp"],
      ["abd", "lc", "scal"],
    ],
    bwL2: [
      ["smrdl", "hsq"],
      ["mkick", "slc2", "mab"],
    ],
    bwU2: [
      ["smp", "crow"],
      ["mlr", "mtri", "pl"],
    ],
    bsLw: [["mht"], ["lp", "abd", "scal"]],
    bsUw: [["lat"], ["cp", "mlr", "pl"]],
    bsLw2: [["smrdl"], ["lc", "mkick", "mab"]],
    bsUw2: [["crow"], ["smp", "rd", "mtri"]],
  },
  GMC = {
    wsit: [
      "спина прижата к стене, колени над стопами; чем меньше сгиб в колене, тем легче",
      "спина притиснута до стіни, коліна над стопами; що менший згин у коліні, то легше",
      "back flat on the wall, knees over feet; the less you bend, the easier",
    ],
    lp: [
      "поясница прижата, колени по линии носков, внизу таз не отрывается",
      "поперек притиснутий, коліна по лінії носків, унизу таз не відривається",
      "lower back pressed in, knees over toes, hips stay down at the bottom",
    ],
    smsq: [
      "стопы чуть впереди грифа, спина прямая, присед до параллели",
      "стопи трохи попереду грифа, спина рівна, присід до паралелі",
      "feet slightly ahead of the bar, back straight, squat to parallel",
    ],
    hsq: [
      "спина и таз прижаты, стопы на ширине плеч, колени по линии носков",
      "спина й таз притиснуті, стопи на ширині плечей, коліна по лінії носків",
      "back and hips against the pad, feet shoulder-width, knees over toes",
    ],
    smlun: [
      "шаг широкий, корпус вертикально, заднее колено почти до пола",
      "крок широкий, корпус вертикально, заднє коліно майже до підлоги",
      "long stance, torso upright, back knee almost to the floor",
    ],
    smrdl: [
      "колени чуть согнуты, таз назад, гриф вдоль ног, спина прямая",
      "коліна трохи зігнуті, таз назад, гриф уздовж ніг, спина рівна",
      "knees soft, hips back, bar close to the legs, back straight",
    ],
    cp: [
      "рукояти на уровне середины груди, лопатки сведены",
      "рукояті на рівні середини грудей, лопатки зведені",
      "handles at mid-chest height, shoulder blades pulled together",
    ],
    smi: [
      "скамья 30°, гриф опускайте к верху груди",
      "лава 30°, гриф опускайте до верху грудей",
      "bench at 30°, lower the bar to the upper chest",
    ],
    smp: [
      "рукояти на уровне плеч, спина на спинке, без прогиба",
      "рукояті на рівні плечей, спина на спинці, без прогину",
      "handles at shoulder height, back on the pad, no arching",
    ],
    lat: [
      "тяните к верху груди, локти вниз, без раскачки",
      "тягніть до верху грудей, лікті вниз, без розгойдування",
      "pull to the upper chest, elbows down, no swinging",
    ],
    mrow: [
      "грудь на упоре, тяните локтями назад, сведите лопатки",
      "груди на упорі, тягніть ліктями назад, зведіть лопатки",
      "chest on the pad, drive the elbows back, squeeze the shoulder blades",
    ],
    crow: [
      "спина прямая, тяните к животу, корпус не раскачивайте",
      "спина рівна, тягніть до живота, корпус не розгойдуйте",
      "back straight, pull to the belly, keep the torso still",
    ],
    le: [
      "ось тренажёра на уровне колена, вверху пауза 1 с",
      "вісь тренажера на рівні коліна, вгорі пауза 1 с",
      "machine axis in line with the knee, pause 1 s at the top",
    ],
    lc: [
      "валик над пятками, таз прижат, опускайте медленно",
      "валик над п’ятами, таз притиснутий, опускайте повільно",
      "pad above the heels, hips down, lower slowly",
    ],
    slc2: [
      "ось на уровне колена, бёдра зафиксированы валиком",
      "вісь на рівні коліна, стегна зафіксовані валиком",
      "axis in line with the knee, thighs locked under the pad",
    ],
    mht: [
      "упор под лопатки, подбородок прижат, вверху пауза 1 с",
      "упор під лопатки, підборіддя притиснуте, вгорі пауза 1 с",
      "pad under the shoulder blades, chin tucked, pause 1 s at the top",
    ],
    abd: [
      "спина на спинке, разводите до конца, возвращайте медленно",
      "спина на спинці, розводьте до кінця, повертайте повільно",
      "back on the pad, push out fully, return slowly",
    ],
    add: [
      "сводите ноги плавно, без рывка в растянутом положении",
      "зводьте ноги плавно, без ривка в розтягнутому положенні",
      "bring the legs together smoothly, no jerk from the stretch",
    ],
    pdk: [
      "локти чуть согнуты, рукояти на уровне груди",
      "лікті трохи зігнуті, рукояті на рівні грудей",
      "elbows slightly bent, handles at chest height",
    ],
    mlr: [
      "подушки у локтей, поднимайте до уровня плеч",
      "подушки біля ліктів, піднімайте до рівня плечей",
      "pads at the elbows, raise to shoulder height",
    ],
    rd: [
      "руки почти прямые, разводите до линии корпуса",
      "руки майже прямі, розводьте до лінії корпусу",
      "arms almost straight, open to the line of the torso",
    ],
    mbc: [
      "подмышки на краю подушки, внизу не бросайте вес",
      "пахви на краю подушки, унизу не кидайте вагу",
      "armpits on the pad edge, don’t drop the weight at the bottom",
    ],
    mtri: ["локти на подушке, разгибайте до конца", "лікті на подушці, розгинайте до кінця", "elbows on the pad, extend fully"],
    tri: [
      "локти прижаты к корпусу, разгибайте до конца",
      "лікті притиснуті до корпусу, розгинайте до кінця",
      "elbows pinned to your sides, extend fully",
    ],
    cbc: ["локти неподвижны, без раскачки корпусом", "лікті нерухомі, без розгойдування корпусом", "elbows still, no body swing"],
    spd: [
      "руки почти прямые, тяните рукоять к бёдрам",
      "руки майже прямі, тягніть рукоять до стегон",
      "arms almost straight, pull the bar down to the thighs",
    ],
    scal: [
      "подушка на бёдрах у колен, полная амплитуда, пауза внизу",
      "подушка на стегнах біля колін, повна амплітуда, пауза внизу",
      "pad on the thighs near the knees, full range, pause at the bottom",
    ],
    mab: [
      "тяните рёбра к тазу, не тяните руками",
      "тягніть ребра до таза, не тягніть руками",
      "bring the ribs to the pelvis, don’t pull with the arms",
    ],
    hyp: [
      "валик на уровне таза, разгибайтесь до прямой линии, без переразгибания",
      "валик на рівні таза, розгинайтеся до прямої лінії, без перерозгинання",
      "pad at hip level, rise to a straight line, don’t overextend",
    ],
    mkick: [
      "корпус неподвижен, отводите ногу до линии корпуса",
      "корпус нерухомий, відводьте ногу до лінії корпусу",
      "torso still, take the leg back to the line of the torso",
    ],
  },
  GBB = new Set(["fsq", "psq", "bbi", "cgbp", "pndl", "gm", "sq", "bp", "dl", "rdl", "row"]),
  GLW = new Set([
    "srdl",
    "rlun",
    "fsq",
    "psq",
    "gm",
    "sq",
    "dl",
    "rdl",
    "lp",
    "lc",
    "le",
    "cal",
    "ht",
    "bss",
    "lun",
    "gs",
    "abd",
    "stu",
    "kick",
    "drdl",
    "smsq",
    "hsq",
    "smrdl",
    "smlun",
    "mht",
    "slc2",
    "add",
    "scal",
    "lpcal",
    "mkick",
  ]),
  GTR = {
    srdl: 0.12,
    rlun: 0.14,
    fsq: 0.55,
    psq: 0.6,
    bbi: 0.5,
    cgbp: 0.5,
    pndl: 0.5,
    gm: 0.35,
    tbar: 0.5,
    bbc: 0.25,
    bp: 0.6,
    sq: 0.7,
    dl: 0.9,
    rdl: 0.6,
    row: 0.5,
    lp: 1.4,
    lat: 0.55,
    crow: 0.55,
    cp: 0.55,
    smp: 0.4,
    idb: 0.17,
    dbp: 0.2,
    dsp: 0.15,
    lat2: 0.07,
    bc: 0.11,
    hcurl: 0.11,
    tri: 0.28,
    skull: 0.25,
    otd: 0.25,
    fly: 0.14,
    lc: 0.4,
    le: 0.5,
    cal: 0.7,
    ht: 0.9,
    bss: 0.14,
    lun: 0.14,
    gs: 0.3,
    rd: 0.2,
    fp: 0.2,
    abd: 0.5,
    stu: 0.14,
    kick: 0.12,
    drow: 0.22,
    drdl: 0.22,
    smsq: 0.6,
    hsq: 0.9,
    smbp: 0.55,
    smi: 0.45,
    icp: 0.45,
    smohp: 0.35,
    mrow: 0.5,
    smrdl: 0.55,
    smlun: 0.25,
    mht: 0.9,
    slc2: 0.4,
    add: 0.55,
    pdk: 0.35,
    mlr: 0.15,
    clr: 0.06,
    mbc: 0.2,
    cbc: 0.2,
    mtri: 0.3,
    spd: 0.25,
    scal: 0.6,
    lpcal: 1.2,
    mab: 0.35,
    mkick: 0.15,
  };
function gTW(k, t, e) {
  const r = GTR[k];
  if (!r || !e.w) return 0;
  const f = t.sex === "f" ? (GLW.has(k) ? 0.75 : 0.55) : 1,
    lv = [1, 1.35, 1.7][t.lvl] || 1;
  const W = e.bmi > 30 && e.h ? 27 * (e.h / 100) ** 2 : e.w,
    ag = e.a >= 40 ? Math.max(0.75, 1 - 0.01 * (e.a - 40)) : 1;
  return W * r * f * lv * ag * ((t.health || []).includes("heart") ? 0.8 : 1) * 0.9;
}
function gS0(t) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (/^\d{4}-\d{2}-\d{2}$/.test(t.st || "")) {
    const x = z(t.st);
    if (x >= d) return x;
  }
  return t.st === "sched" ? null : new Date().getHours() >= 21 ? dt(d, 1) : d;
}
function gSch(t, N, S0) {
  const R = [],
    td = new Date();
  td.setHours(0, 0, 0, 0);
  if (N.includes("_r") || (t.split === "my" && Ka(t))) {
    const b0 = S0 || dt(td, 1);
    for (let i = 0; i < t.weeks * 7; i++) {
      const k = N[i % N.length];
      k !== "_r" && R.push({ key: k, d: dt(b0, i), di: i % N.length, C: Math.floor(i / 7) });
    }
    return R;
  }
  const wd = t.wd && t.wd.length ? t.wd : wc[t.days] || [0, 2, 4],
    tot = t.weeks * t.days;
  let d = new Date(S0 || td),
    pv = null,
    i = 0;
  for (let g = 0; i < tot && g < 1500; g++, d = dt(d, 1)) {
    const w = (d.getDay() + 6) % 7,
      ok =
        i === 0
          ? S0 && /^\d{4}-\d{2}-\d{2}$/.test(t.st || "") && q(S0) === t.st
            ? !0
            : wd.includes(w)
          : wd.includes(w) && (i > 1 || wd.includes((pv.getDay() + 6) % 7) || d - pv >= 2 * 864e5 - 36e5);
    ok && (R.push({ key: N[i % N.length], d: new Date(d), di: i % t.days, C: Math.floor(i / t.days) }), (pv = new Date(d)), i++);
  }
  return R;
}
function Ec(t) {
  const e = gl(t),
    [n, s, i, l, r, c, p] = rl[t.goal] || rl.mass,
    d = bn[Q] ?? 0,
    u = t.lvl === 0 ? -1 : 0,
    HT = (t.health || []).includes("heart"),
    h = Math.min(e.gentle ? 3 : t.lvl > 0 && t.days <= 2 ? 5 : 4, Math.max(2, n + u + (t.lvl > 0 && t.days <= 2 ? 1 : 0))),
    m = Math.min(3, Math.max(2, i));
  let f = s,
    b = l;
  (HT || e.young) && ((f = Math.max(f, 12)), (b = Math.max(b, 15)));
  e.gentle && !HT && ((f = Math.max(f, 10)), (b = Math.max(b, 12)));
  const v = t.sex === "f";
  let x = r,
    M = c;
  (t.lvl === 0 || e.gentle) && ((f = Math.max(f, 10)), (b = Math.max(b, 12)), (x = "90–120"), (M = "60–90"));
  const _ = null,
    j = Math.min(40, Math.max(21, +t.cyl || 28)),
    N = ll(t),
    U = Dn(),
    D = [],
    S = t.health || [],
    L = C => {
      if (t.home == 2) {
        C = (t.bar && bwbar[C]) || bwc[C] || C;
        const Z = (+t.lvl === 0 ? BEZ : +t.lvl === 2 && !e.gentle ? AHZ : {})[C];
        Z && (C = Z);
      } else t.home && fc[C] && (C = fc[C]);
      return JuP(t.home == 2 ? "b" : t.home ? "d" : "g", S, C);
    },
    J = (() => {
      const C = new Date();
      C.setHours(0, 0, 0, 0);
      const T = (C.getDay() + 6) % 7;
      return dt(C, T === 0 ? 0 : 7 - T);
    })(),
    S0 = gS0(t),
    SC = gSch(t, ll(t), S0),
    M0 = (() => {
      const f = SC[0] ? new Date(SC[0].d) : new Date();
      return (f.setHours(0, 0, 0, 0), dt(f, -((f.getDay() + 6) % 7)));
    })(),
    $ = t.weeks >= (+t.lvl === 2 ? 5 : 6),
    it = [
      ["Отдых", "Відпочинок", "Rest"],
      ["мин", "хв", "min"],
      ["с", "с", "s"],
    ],
    vt = Math.max(
      t.goal === "mass" ? 0 : t.goal === "loss" ? 2 : t.goal === "recomp" ? 1 : Math.min(2, 7 - t.days),
      e.diab ? Math.min(2, 7 - t.days) : 0,
    ),
    Ht = Ka(t) ? [] : [0, 1, 2, 3, 4, 5, 6].filter(C => !t.wd.includes(C)),
    P = vt
      ? [...new Set(Array.from({ length: Math.min(vt, Ht.length) }, (C, T) => Ht[Math.floor((T * Ht.length) / Math.min(vt, Ht.length))]))]
      : [];
  for (let C = 0; C < t.weeks; C++) {
    const T = $ && C === t.weeks - 1,
      O = T ? 0.9 : 1 + (e.gentle ? 0.015 : 0.025) * C,
      X = T ? 0 : Math.min(2, Math.floor(C / 2)),
      Ct = t.weeks < 2 ? "" : (Q === "en" ? "Wk " : Q === "uk" ? "Тиж. " : "Нед. ") + (C + 1) + " · ",
      Tt = T ? (Q === "en" ? " (deload)" : Q === "uk" ? " (розвантаження)" : " (разгрузка)") : "";
    SC.filter(z9 => z9.C === C).forEach(({ key: lt, d: ft }, zi, za) => {
      const [Bt, ue0, ot0, wt, TG] = Ua[lt],
        X2 = wt === 2,
        BG = !t.home && (X2 || (t.lvl === 0 && !wt)) && GBG[lt],
        ue = BG ? BG[0] : ue0,
        ot = BG ? BG[1] : ot0,
        gt = [],
        TH = +t.lvl === 2 && TG && !e.gentle && !HT && !e.young ? TG : "",
        hD = TH === "H" ? Math.min(5, h + 1) : h,
        fD = TH === "H" ? (t.goal === "loss" ? 6 : 5) : TH === "V" ? Math.max(f, 10) : f,
        bD = TH === "V" ? Math.max(b, 12) : b,
        xD = TH === "H" ? "3–4" : TH === "V" ? "90–120" : x,
        ut = (te, Aa) => {
          const _e = L(te);
          if (!_e || gt.some(yi => yi.k === _e)) return;
          const Ns = il(_e),
            OV = (t.ovr || {})[Ns] || null,
            oa = OV && OV.s ? Math.max(1, OV.s - (T ? 1 : 0)) : _e === "wsit" ? 4 - (T ? 1 : 0) : Math.max(2, (Aa ? hD : m) - (T ? 1 : 0)),
            ir = Aa ? fD : bD,
            lqB = t.who != null ? QuW(String(t.who).trim(), Ns) : QuB(Ns),
            lq = lqB ? lqB.e : 0,
            lr = lq || (t.who != null ? 0 : gTW(_e, t, e)),
            trw = !lq && lr > 0,
            bwx = t.home == 2 && BWS.has(_e),
            rr =
              bwx ||
              _e === "pu" ||
              _e === "pull" ||
              _e === "dip" ||
              _e === "pl" ||
              _e === "wsit" ||
              _e === "ab" ||
              _e === "llr" ||
              _e === "gbr" ||
              _e === "kickh" ||
              _e === "abdh";
          let Is = 0;
          const UX = DBK.has(_e) && !qt() ? 1 : U;
          const WkM = o9 => {
              let w9 = 0;
              lr &&
                !rr &&
                ((w9 = Math.max(UX, Math.round((lr * (Yu[ir] || 0.65) * o9) / UX) * UX)), trw && GBB.has(_e) && w9 < 20 && (w9 = 20));
              OV && OV.w > 0 && (w9 = Math.max(UX, Math.round((OV.w * o9) / UX) * UX));
              return w9;
            },
            WkG = c9 => WkM(1 + (e.gentle ? 0.015 : 0.025) * c9);
          Is = WkM(O);
          let DP = 0;
          if (Is > 0 && !T) for (let c9 = C; c9 > 0 && DP < 3 && WkG(c9) === WkG(c9 - 1); c9--) DP++;
          const Cg =
              DP && !(OV && OV.r)
                ? ir + DP
                : OV && OV.r
                  ? +OV.r
                  : _e === "pl"
                    ? 30 + 10 * Math.min(3, C)
                    : _e === "wsit"
                      ? 60 + 20 * Math.min(3, C)
                      : _e === "spl"
                        ? 20 + 5 * Math.min(3, C)
                        : bwx
                          ? Math.max(ir, Aa ? 10 : 12) + Math.min(4, C)
                          : lr || rr || t.who != null
                            ? ir
                            : ir + X,
            bi = [];
          Aa &&
            Is >= U * 4 &&
            !e.gentle &&
            (bi.push([Math.round((Is * 0.5) / UX) * UX, 12, 1], [Math.round((Is * 0.7) / UX) * UX, 6, 2]),
            t.goal === "mass" && t.lvl > 0 && bi.push([Math.round((Is * 0.85) / UX) * UX, 3, 2]));
          if (GBB.has(_e))
            for (let z8 = bi.length - 1; z8 >= 0; z8--) ((bi[z8][0] = Math.max(20, bi[z8][0])), bi[z8][0] >= Is && bi.splice(z8, 1));
          for (let yi = 0; yi < oa; yi++) bi.push([Is, Cg]);
          gt.push({
            why:
              Is > 0
                ? {
                    cl: t.who != null ? 1 : 0,
                    h: lq ? lqB : null,
                    e: lr,
                    p: Yu[ir] || 0.65,
                    o: O,
                    r: DP ? ir : Cg,
                    pr: DP,
                    dl: T,
                    tw: trw ? 1 : 0,
                    bw: +(e.w || 0),
                  }
                : null,
            k: _e,
            name: Ns,
            s: bi,
            bw: bwx ? 1 : 0,
            c:
              (t.lvl === 0
                ? (GCP.has(_e) ? ["Многосуставное", "Багатосуглобова", "Multi-joint"] : ["Изолирующее", "Ізолювальна", "Isolation"])[d] +
                  " · "
                : "") +
              it[0][d] +
              " " +
              (Aa ? xD + " " + (/^\d–\d$/.test(xD) ? it[1][d] : it[2][d]) : M + " " + it[2][d]) +
              (!rr && (Aa || (t.lvl > 0 && !e.gentle))
                ? " · " +
                  (t.lvl === 0 || e.gentle
                    ? [
                        "2–3 повтора в запасе, без отказа — сначала техника",
                        "2–3 повтори в запасі, без відмови — спершу техніка",
                        "2–3 reps in reserve, no failure — technique first",
                      ][d]
                    : Aa
                      ? ["1–2 повтора в запасе (RPE 8–9)", "1–2 повтори в запасі (RPE 8–9)", "1–2 reps in reserve (RPE 8–9)"][d]
                      : [
                          "последний подход — 0–1 повтор в запасе",
                          "останній підхід — 0–1 повтор у запасі",
                          "last set — 0–1 reps in reserve",
                        ][d])
                : "") +
              (bwx
                ? (_e === "pl" || _e === "spl" ? "" : " · " + ["1–3 повтора в запасе", "1–3 повтори в запасі", "1–3 reps in reserve"][d]) +
                  (bwl[_e]
                    ? " · " +
                      ["легче", "легше", "easier"][d] +
                      ": " +
                      bwl[_e][0][d] +
                      " · " +
                      ["сложнее", "складніше", "harder"][d] +
                      ": " +
                      bwl[_e][1][d]
                    : "") +
                  " · " +
                  (_e === "pl" || _e === "spl"
                    ? ["каждую неделю +5–10 с", "щотижня +5–10 с", "add 5–10 s each week"]
                    : [
                        "больше 20 повторов легко — берите вариант сложнее",
                        "понад 20 повторів легко — беріть складніший варіант",
                        "20+ easy reps — move to the harder version",
                      ])[d]
                : "") +
              (trw && Is
                ? " · ⚖️ " +
                  [
                    "пробный вес — подберите по ощущениям",
                    "пробна вага — підберіть за відчуттями",
                    "trial weight — adjust it to how it feels",
                  ][d]
                : "") +
              (lq && Is && !rr
                ? " · ⚖️ " +
                  (t.who != null
                    ? [
                        "вес — из отчётов клиента (лучший подход)",
                        "вага — зі звітів клієнта (найкращий підхід)",
                        "weight from the client's reports (best set)",
                      ]
                    : [
                        "вес — из вашей истории (лучший подход)",
                        "вага — з вашої історії (найкращий підхід)",
                        "weight from your history (best set)",
                      ])[d]
                : "") +
              (t.lvl === 0 && C < 2 && GMC[_e] ? " · 🔧 " + GMC[_e][d] : "") +
              (+t.lvl === 2 && !t.home && (_e === "pull" || _e === "dip")
                ? " · " +
                  [
                    "легко 10+ повторов — добавьте вес на поясе",
                    "легко 10+ повторів — додайте вагу на поясі",
                    "10+ easy reps — add weight on a belt",
                  ][d]
                : "") +
              (_e === "wsit"
                ? " · " +
                  [
                    "держите указанные секунды и дышите ровно — изометрия снижает давление",
                    "тримайте вказані секунди й дихайте рівно — ізометрія знижує тиск",
                    "hold for the given seconds and breathe steadily — isometrics lower blood pressure",
                  ][d]
                : ""),
          });
        },
        xt = wt ? ue.length : t.lvl === 0 ? (t.days >= 5 ? 1 : 2) : t.lvl === 1 ? (t.days >= 5 ? 2 : 3) : t.days >= 5 ? 3 : 4,
        Zt = wt ? ot.length : t.lvl === 0 ? (xt === 1 ? 4 : 3) : t.lvl === 2 && t.days <= 3 ? 2 : 3;
      {
        let nb = 0;
        for (const te of wt || BG ? ue : [...new Set([...ue, ...ot.filter(z9 => GCP.has(z9)), ...(GBX[lt] || [])])]) {
          if (nb >= xt) break;
          if (BG && !X2 && !GCP.has(L(te))) continue;
          const b0 = gt.length;
          (ut(te, !0), gt.length > b0 && nb++);
        }
      }
      const Ae = gt.length;
      if (!wt || X2) {
        const LG = ue.some(te => /^(fsq|psq|gm|drdl|stu|sq|ht|lp|rdl|dl|bss|gs|smsq|hsq|smrdl|smlun|mht|lun)$/.test(te)),
          UP = ue.some(te =>
            /^(bbi|cgbp|dip|pndl|tbar|bp|dbp|idb|row|crow|drow|dsp|lat|pull|smp|cp|smbp|smi|icp|smohp|mrow|apul)$/.test(te),
          ),
          HX = [];
        S.includes("back") && HX.push("pl");
        LG && S.includes("knee") && HX.push("le", "abd");
        UP && S.includes("shoulder") && HX.push("fp");
        LG && S.includes("vein") && HX.push("cal");
        LG && S.includes("heart") && HX.push("wsit");
        UP && S.includes("shoulder") && HX.push("crow");
        for (const te of HX) {
          if (gt.length >= Ae + Zt) break;
          ut(te, !1);
        }
      }
      for (const te of wt ? ot.slice(0, Zt) : BG ? ot : [...ue, ...ot]) {
        if (gt.length >= Ae + Zt) break;
        if (BG && !X2 && GCP.has(L(te))) continue;
        ut(te, !1);
      }
      const cn = ue.some(te => /^(fsq|psq|gm|drdl|stu|lun|sq|ht|lp|rdl|dl|bss|gs|smsq|hsq|smrdl|smlun|mht)$/.test(te)),
        be =
          wt && !X2
            ? []
            : BG
              ? cn
                ? ["le", "lc", "scal", "add", "abd", "mab", "hyp"]
                : ["mlr", "rd", "mtri", "mbc", "spd", "cbc", "mab"]
              : t.home == 2
                ? cn
                  ? ["ht", "lc", "abd", "cal", "hyp", "dbug", "pl"]
                  : ["lat2", "hyp", "tri", "dbug", "pl"]
                : cn
                  ? ["ht", "lc", "le", "abd", "cal", "hyp", "ab", "pl"]
                  : ["lat", "crow", "cp", "lat2", "rd", "tri", "bc", "pl"];
      for (const te of be) {
        if (gt.length >= xt + Zt) break;
        if (BG && GCP.has(L(te))) continue;
        ut(te, !1);
      }
      if (p) for (let te = Ae + 1; te < gt.length; te += 2) gt[te].ss = 1;
      if (_) {
        const te = (((Math.round((ft - _) / 864e5) % j) + j) % j) + 1,
          Aa = te > Math.round(j / 2);
        gt[0] &&
          (gt[0].c =
            (Aa
              ? ["🌙 Лютеиновая фаза (день ", "🌙 Лютеїнова фаза (день ", "🌙 Luteal phase (day "][d] +
                te +
                [
                  "): фаза не влияет на результат — если самочувствие хуже, снизьте вес на 5–10 %",
                  "): фаза не впливає на результат — якщо самопочуття гірше, зменште вагу на 5–10 %",
                  "): the phase doesn't change results — if you feel worse, take 5–10 % off the weight",
                ][d]
              : ["🌸 Фолликулярная фаза (день ", "🌸 Фолікулярна фаза (день ", "🌸 Follicular phase (day "][d] +
                te +
                ["): тренируйтесь по плану", "): тренуйтеся за планом", "): train as planned"][d]) +
            " · " +
            gt[0].c);
      }
      const Ft = t.goal === "loss" && !e.noHiit && zi === za.length - 1 && !T;
      (gt.push(Ac(t, e, C, Ft ? "hiit" : "after")), D.push({ date: q(ft), name: Ct + Bt[d] + Tt, items: gt }));
    });
    for (const lt of P) {
      const ft = dt(M0, C * 7 + lt);
      if ((SC[0] && ft <= SC[0].d) || SC.some(z9 => q(z9.d) === q(ft))) continue;
      D.push({
        date: q(ft),
        name: Ct + (Q === "en" ? "Cardio" : Q === "uk" ? "Кардіо" : "Кардио"),
        items: [Ac(t, e, C, "day")],
        cardio: 1,
      });
    }
  }
  return D.sort((C, T) => (C.date < T.date ? -1 : 1));
}
function sh(t, e, D) {
  const n = bn[Q] ?? 0,
    s = t.health || [],
    i = [],
    l = (r, c, p) => [r, c, p][n],
    P = (g, r, c, p) => i.push({ g, s: l(r, c, p) }),
    L = t.goal === "loss",
    B = e.bmi >= 30;
  Ka(t)
    ? P(
        0,
        "Занятия по кругу: если пропустили тренировку, просто продолжайте со следующей по списку — не нужно сокращать время отдыха, чтобы «догнать» график.",
        "Заняття по колу: якщо пропустили тренування, просто продовжуйте з наступного за списком — не треба скорочувати відпочинок, щоб «наздогнати» графік.",
        "Training in a loop: if you missed a workout, just continue with the next one on the list — no need to cut rest to “catch up”.",
      )
    : t.lvl === 2 &&
      t.days >= 5 &&
      P(
        0,
        "Гибкое расписание: если тяжело восстанавливаться в фиксированные дни недели, выберите режим «По кругу» с комфортным числом дней отдыха.",
        "Гнучкий розклад: якщо важко відновлюватися у фіксовані дні тижня, виберіть режим «По колу» з комфортною кількістю днів відпочинку.",
        "Flexible schedule: if fixed weekdays make recovery hard, choose “In a loop” with as many rest days as feel right.",
      );
  +t.lvl === 2 &&
    P(
      0,
      "Тяжёлые и объёмные дни: в тяжёлый день базовые упражнения по 5 повторов с большим весом и отдыхом 3–4 минуты, в объёмный — 10–12 повторов с меньшим весом. Сила растёт так же, как при обычной схеме, а нагрузка разнообразнее (мета-анализ Harries 2015).",
      "Важкі й об’ємні дні: у важкий день базові вправи по 5 повторів з більшою вагою й відпочинком 3–4 хвилини, в об’ємний — 10–12 повторів з меншою вагою. Сила росте так само, як за звичайною схемою, а навантаження різноманітніше (метааналіз Harries 2015).",
      "Heavy and volume days: on a heavy day do the main lifts for 5 reps with more weight and 3–4 minutes of rest, on a volume day 10–12 reps with less weight. Strength grows as with a standard plan, and the load is more varied (Harries 2015 meta-analysis).",
    );
  t.lvl === 0 &&
    (P(
      0,
      "Старт для новичка: прорабатывайте каждую мышцу 2 раза в неделю по 8–12 повторов, оставляя 2–3 повтора в запасе. Отдых: 1,5–2 минуты в базовых упражнениях и 60–90 секунд в изолирующих.",
      "Старт для новачка: опрацьовуйте кожен м’яз 2 рази на тиждень по 8–12 повторів, залишаючи 2–3 повтори в запасі. Відпочинок: 1,5–2 хвилини в базових вправах і 60–90 секунд в ізолювальних.",
      "Beginner start: train each muscle twice a week for 8–12 reps, leaving 2–3 reps in reserve. Rest: 1.5–2 minutes on compound lifts and 60–90 seconds on isolation moves.",
    ),
    P(
      0,
      "Первые 2 недели: сейчас техника важнее цифр на штанге. Берите вес, с которым все повторы даются легко и под контролем.",
      "Перші 2 тижні: зараз техніка важливіша за цифри на штанзі. Беріть вагу, з якою всі повтори даються легко й під контролем.",
      "First 2 weeks: technique matters more than the numbers on the bar. Use a weight that lets you do every rep easily and under control.",
    ),
    P(
      0,
      "Порядок упражнений: многосуставные — движение сразу в двух и более суставах (жим ногами: тазобедренный и колено; жим от груди: плечо и локоть; тяга блока: плечо и локоть). Они нагружают много мышц и самые тяжёлые, поэтому идут в начале тренировки, затем — изолирующие." +
        (t.home ? "" : " Всё в тренажёрах."),
      "Порядок вправ: багатосуглобові — рух одразу у двох і більше суглобах (жим ногами: кульшовий і коліно; жим від грудей: плече й лікоть; тяга блока: плече й лікоть). Вони навантажують багато м’язів і найважчі, тому йдуть на початку тренування, потім — ізолювальні." +
        (t.home ? "" : " Усе в тренажерах."),
      "Exercise order: multi-joint exercises move two or more joints at once (leg press: hip and knee; chest press: shoulder and elbow; lat pulldown: shoulder and elbow). They load many muscles and are the heaviest, so they come first, then isolation." +
        (t.home ? "" : " Everything is on machines."),
    ));
  t.sex === "f" &&
    (P(
      0,
      "Акцент на низ тела: подходы, повторы и отдых такие же, как у мужчин, но основной упор делаем на ноги и ягодицы, а верх тела тренируем реже — 2 раза в неделю.",
      "Акцент на низ тіла: підходи, повтори й відпочинок такі самі, як у чоловіків, але основний наголос — на ноги й сідниці, а верх тіла тренуємо рідше — 2 рази на тиждень.",
      "Lower-body focus: sets, reps and rest are the same as for men, but the main emphasis is on legs and glutes, and the upper body is trained less often — twice a week.",
    ),
    P(
      0,
      "Кор и ягодицы: сильные мышцы центра тела и ягодиц защищают колени и поясницу от лишней нагрузки.",
      "Кор і сідниці: сильні м’язи центру тіла й сідниць захищають коліна й поперек від зайвого навантаження.",
      "Core and glutes: strong core and glute muscles protect your knees and lower back from extra load.",
    ));
  t.lvl !== 0 &&
    t.home != 2 &&
    P(
      0,
      "Рабочая интенсивность: заканчивайте подход так, чтобы в запасе оставалось 1–2 повтора до полного отказа.",
      "Робоча інтенсивність: закінчуйте підхід так, щоб у запасі лишалося 1–2 повтори до повної відмови.",
      "Working intensity: end each set with 1–2 reps left before failure.",
    );
  t.home == 2 &&
    P(
      0,
      "Тренировки дома без инвентаря: мышцы отлично растут и от лёгкой нагрузки, если работать близко к усталости (Lopez 2021). Делайте 8–20 повторов (оставляя 1–3 в запасе) и каждую неделю добавляйте по 1 повтору. Стало легко делать больше 20 — переходите к более сложному варианту упражнения (подсказка в каждом упражнении; Kotarsky 2018).",
      "Тренування вдома без інвентарю: м’язи чудово ростуть і від легкого навантаження, якщо працювати близько до втоми (Lopez 2021). Робіть 8–20 повторів (залишаючи 1–3 в запасі) і щотижня додавайте по 1 повтору. Стало легко робити понад 20 — переходьте до складнішого варіанту вправи (підказка в кожній вправі; Kotarsky 2018).",
      "Home training without equipment: muscles grow well even with light loads if you work close to fatigue (Lopez 2021). Do 8–20 reps (leaving 1–3 in reserve) and add 1 rep every week. Once more than 20 feels easy, move to a harder version of the exercise (tip in each exercise; Kotarsky 2018).",
    );
  const W = B
      ? [
          " Пробные веса посчитаны от массы тела при ИМТ 27 для вашего роста.",
          " Пробні ваги розраховано від маси тіла з ІМТ 27 для вашого зросту.",
          " Trial weights use the body weight at BMI 27 for your height.",
        ]
      : ["", "", ""],
    J = [
      "Выбирайте варианты без ударной нагрузки (ходьба, велотренажёр, эллипс), чтобы беречь суставы.",
      "Обирайте варіанти без ударного навантаження (ходьба, велотренажер, еліпс), щоб берегти суглоби.",
      "Choose low-impact options (walking, bike, elliptical) to protect your joints.",
    ];
  L
    ? (P(
        0,
        "Рабочие веса на похудении: старайтесь держать те же веса, что и на наборе массы — это поможет сохранить мышцы." + W[0],
        "Робочі ваги на схудненні: намагайтеся зберігати ті самі ваги, що й під час набору маси — це допоможе втримати м’язи." + W[1],
        "Working weights while losing fat: try to keep the same weights as when bulking — it helps you keep muscle." + W[2],
      ),
      P(
        0,
        "Кардио: выполняйте после силовой тренировки." + (B ? " " + J[0] : ""),
        "Кардіо: виконуйте після силового тренування." + (B ? " " + J[1] : ""),
        "Cardio: do it after lifting." + (B ? " " + J[2] : ""),
      ))
    : (B &&
        P(
          0,
          "Стартовые веса: приложение рассчитало их ориентировочно от массы тела при ИМТ 27 для вашего роста (оценка Million) — смело корректируйте под свои ощущения.",
          "Стартові ваги: застосунок розрахував їх орієнтовно від маси тіла при ІМТ 27 для вашого зросту (оцінка Million) — сміливо коригуйте під свої відчуття.",
          "Starting weights: the app estimated them from body weight at a BMI of 27 for your height (a Million estimate) — feel free to adjust them to how they feel.",
        ),
      t.goal === "mass" &&
        (P(
          0,
          "Набор мышечной массы: главное — общее число рабочих подходов на мышцу за неделю и постепенный рост веса или повторений.",
          "Набір м’язової маси: головне — загальна кількість робочих підходів на м’яз за тиждень і поступове зростання ваги або повторень.",
          "Building muscle: what matters most is total working sets per muscle per week and a gradual increase in weight or reps.",
        ),
        P(
          0,
          "Как добавлять нагрузку: каждую неделю старайтесь сделать чуть больше повторов. Когда уверенно выполняете верхнюю границу повторов во всех подходах — немного увеличьте вес.",
          "Як додавати навантаження: щотижня намагайтеся зробити трохи більше повторів. Коли впевнено виконуєте верхню межу повторів у всіх підходах — трохи збільште вагу.",
          "How to add load: try to do a few more reps each week. Once you confidently hit the top of the rep range in every set, add a little weight.",
        )),
      t.goal === "recomp" &&
        (P(
          0,
          "Рекомпозиция (жир уходит, мышцы растут): тренируйте каждую мышцу 2 раза в неделю с хорошим усилием, но в умеренном объёме.",
          "Рекомпозиція (жир іде, м’язи ростуть): тренуйте кожен м’яз 2 рази на тиждень із добрим зусиллям, але в помірному обсязі.",
          "Recomposition (losing fat, gaining muscle): train each muscle twice a week with solid effort but moderate volume.",
        ),
        P(
          0,
          "Как добавлять нагрузку: от тренировки к тренировке добавляйте повторы или немного веса.",
          "Як додавати навантаження: від тренування до тренування додавайте повтори або трохи ваги.",
          "How to add load: from workout to workout, add reps or a little weight.",
        )),
      t.goal === "dry" &&
        (P(
          0,
          "Работа на рельеф (сушка): старайтесь удерживать привычные рабочие веса, а количество подходов можно сократить на 20–30%.",
          "Робота на рельєф (сушка): намагайтеся втримувати звичні робочі ваги, а кількість підходів можна скоротити на 20–30%.",
          "Cutting: try to keep your usual working weights; you can cut the number of sets by 20–30%.",
        ),
        P(
          0,
          "Суперсеты: выполнение двух упражнений подряд без паузы помогает держать пульс высоким и экономит время.",
          "Суперсети: дві вправи поспіль без паузи допомагають тримати пульс високим і заощаджують час.",
          "Supersets: doing two exercises back to back without a break keeps your heart rate up and saves time.",
        )),
      B &&
        P(
          0,
          "Кардио: " + J[0][0].toLowerCase() + J[0].slice(1),
          "Кардіо: " + J[1][0].toLowerCase() + J[1].slice(1),
          "Cardio: " + J[2][0].toLowerCase() + J[2].slice(1),
        ));
  e.a >= 55 &&
    P(
      0,
      "Возраст 55+: уделяйте разминке 10–15 минут, работайте в диапазоне 10–12 повторов и всегда оставляйте 2–3 повтора в запасе.",
      "Вік 55+: приділяйте розминці 10–15 хвилин, працюйте в діапазоні 10–12 повторів і завжди залишайте 2–3 повтори в запасі.",
      "Age 55+: spend 10–15 minutes warming up, work in the 10–12 rep range and always leave 2–3 reps in reserve.",
    );
  e.young &&
    P(
      0,
      "До 16 лет: тренировки только под присмотром наставника, с умеренными весами и упором на правильную технику.",
      "До 16 років: тренування лише під наглядом наставника, з помірними вагами й наголосом на правильну техніку.",
      "Under 16: train only under a coach’s supervision, with moderate weights and a focus on proper technique.",
    );
  L
    ? P(
        1,
        "Шаги при похудении: 8–10 тысяч шагов в день важны для сжигания жира не меньше, чем сами силовые тренировки (Paluch 2022).",
        "Кроки при схудненні: 8–10 тисяч кроків на день важливі для спалювання жиру не менше, ніж самі силові тренування (Paluch 2022).",
        "Steps for fat loss: 8–10 thousand steps a day matter for burning fat as much as the strength workouts themselves (Paluch 2022).",
      )
    : t.goal === "dry" &&
      P(
        1,
        "Шаги на сушке: держите планку в 10–12 тысяч шагов ежедневно; дополнительное кардио подключайте только если вес перестал снижаться.",
        "Кроки на сушці: тримайте планку в 10–12 тисяч кроків щодня; додаткове кардіо підключайте, лише якщо вага перестала знижуватися.",
        "Steps when cutting: keep to 10–12 thousand steps every day; add extra cardio only if your weight stops going down.",
      );
  P(
    1,
    "Водный баланс: пейте около 30–35 мл воды на каждый килограмм веса тела в сутки.",
    "Водний баланс: пийте близько 30–35 мл води на кожен кілограм ваги тіла на добу.",
    "Hydration: drink about 30–35 ml of water per kilogram of body weight a day.",
  );
  L
    ? P(
        1,
        "Сон при похудении: спите 7–9 часов — при недосыпе организм неохотно отдаёт жир и сильнее тянет на сладкое.",
        "Сон при схудненні: спіть 7–9 годин — при недосипанні організм неохоче віддає жир і сильніше тягне на солодке.",
        "Sleep for fat loss: sleep 7–9 hours — when short on sleep, the body gives up fat reluctantly and craves sweets more.",
      )
    : P(
        1,
        "Сон для роста мышц: 7–9 часов качественного сна — главное время, когда тело восстанавливается и становится сильнее.",
        "Сон для росту м’язів: 7–9 годин якісного сну — головний час, коли тіло відновлюється й стає сильнішим.",
        "Sleep for muscle growth: 7–9 hours of good sleep is the main time your body recovers and gets stronger.",
      );
  L &&
    P(
      2,
      "Безопасный темп похудения: ориентируйтесь на минус 0,5–1% от веса тела в неделю. Силовые берегут мышцы, а шаги и кардио сжигают жир.",
      "Безпечний темп схуднення: орієнтуйтеся на мінус 0,5–1% від ваги тіла на тиждень. Силові бережуть м’язи, а кроки й кардіо спалюють жир.",
      "Safe rate of fat loss: aim for minus 0.5–1% of body weight per week. Strength training protects muscle, while steps and cardio burn fat.",
    );
  t.goal === "recomp" &&
    P(
      2,
      "Весы могут стоять: не пугайтесь плато на весах — ориентируйтесь на замеры сантиметром и фото в зеркале.",
      "Ваги можуть стояти: не лякайтеся плато на вагах — орієнтуйтеся на заміри сантиметром і фото в дзеркалі.",
      "The scale may stall: don’t worry about a plateau — go by tape measurements and mirror photos.",
    );
  P(
    2,
    "Регулярность замеров: снимайте мерки раз в неделю в одно и то же время, чтобы видеть реальную картину.",
    "Регулярність замірів: робіть заміри раз на тиждень в один і той самий час, щоб бачити реальну картину.",
    "Regular measurements: measure once a week at the same time to see the real picture.",
  );
  return (
    s.includes("back") &&
      P(
        3,
        "Бережём спину: силовые и укрепление мышц кора уменьшают дискомфорт в пояснице (Owen 2020, Du 2025). Осевая нагрузка и наклон под весом заменены: гоблет-присед вместо штанги на спине, румынская тяга на одной ноге вместо становой, тяги с упором грудью; в каждом занятии планка, вместо скручиваний — мёртвый жук (McGill 2007). При онемении или слабости в ноге сразу обратитесь к врачу.",
        "Бережемо спину: силові й зміцнення м’язів кора зменшують дискомфорт у попереку (Owen 2020, Du 2025). Осьове навантаження й нахил під вагою замінено: гоблет-присідання замість штанги на спині, румунська тяга на одній нозі замість станової, тяги з упором грудьми; у кожному занятті планка, замість скручувань — мертвий жук (McGill 2007). При онімінні чи слабкості в нозі одразу зверніться до лікаря.",
        "Protecting your back: strength and core training reduce lower-back discomfort (Owen 2020, Du 2025). Axial load and bending under weight are replaced: goblet squats instead of a bar on the back, single-leg Romanian deadlifts instead of deadlifts, chest-supported rows; a plank in every workout and dead bugs instead of crunches (McGill 2007). If you feel numbness or weakness in a leg, see a doctor right away.",
      ),
    s.includes("knee") &&
      P(
        3,
        "Колени: главное — квадрицепс и ягодичные (метаанализ Juhl 2014, консенсус Collins 2018). Приседания — до безболезненной глубины, выпады — назад, глубокие сгибания на одной ноге (болгарские, сисси, гакк) заменены. " +
          (t.home ? "Плюс мосты и отведения." : "Жим ногами и разгибания — в амплитуде без боли, плюс отведения."),
        "Коліна: головне — квадрицепс і сідничні (метааналіз Juhl 2014, консенсус Collins 2018). Присідання — до безболісної глибини, випади — назад, глибокі згинання на одній нозі (болгарські, сіссі, гакк) замінено. " +
          (t.home ? "Плюс містки й відведення." : "Жим ногами й розгинання — в амплітуді без болю, плюс відведення."),
        "Knees: quads and glutes matter most (Juhl 2014 meta-analysis, Collins 2018 consensus). Squats go only as deep as is pain-free, lunges are done backwards, deep single-leg knee bends (Bulgarian, sissy, hack squats) are replaced. " +
          (t.home ? "Plus bridges and hip abduction." : "Leg press and leg extensions stay in a pain-free range, plus hip abduction."),
      ),
    s.includes("shoulder") &&
      P(
        3,
        "Бережём плечи: постепенно растущая силовая нагрузка помогает при боли в плече (Naunton 2020). Брусья, отжимания от скамьи, подтягивания и жим над головой в Смите заменены; жимы — гантелями или в тренажёре, локти 45–60° к корпусу (Kolber 2010). Добавлены тяга к лицу и упражнения для лопаток с лёгким весом.",
        "Бережемо плечі: поступово зростаюче силове навантаження допомагає при болю в плечі (Naunton 2020). Бруси, віджимання від лави, підтягування й жим над головою в Сміті замінено; жими — гантелями або в тренажері, лікті 45–60° до корпусу (Kolber 2010). Додано тягу до обличчя й вправи для лопаток із легкою вагою.",
        "Protecting your shoulders: gradually increasing strength work helps with shoulder pain (Naunton 2020). Dips, bench dips, pull-ups and Smith overhead presses are replaced; presses use dumbbells or a machine, elbows 45–60° from the body (Kolber 2010). Face pulls and light shoulder-blade exercises are added.",
      ),
    (s.includes("back") || s.includes("knee") || s.includes("shoulder")) &&
      P(
        3,
        "Правило контроля боли: дискомфорт во время движения не должен превышать 3 баллов из 10 и обязан полностью проходить к утру. Если больнее — уменьшите вес или амплитуду (модель Thomeé).",
        "Правило контролю болю: дискомфорт під час руху не має перевищувати 3 балів із 10 і повинен повністю минати до ранку. Якщо болить сильніше — зменште вагу або амплітуду (модель Thomeé).",
        "Pain rule: discomfort during a movement should not exceed 3 out of 10 and must be fully gone by morning. If it hurts more, reduce the weight or range of motion (Thomeé model).",
      ),
    s.includes("heart") &&
      P(
        3,
        "Давление, сердце: силовые снижают давление, сильнее всего — изометрия (метаанализ Edwards 2023), поэтому в дни ног — стульчик у стены. Жим ногами и тяжёлые приседы заменены гоблет-приседом: у жима ногами самые высокие скачки давления (MacDougall 1985). Без задержки дыхания и отказа, выдох на усилии. Боль в груди, одышка, головокружение — остановитесь. Согласуйте с врачом.",
        "Тиск, серце: силові знижують тиск, найсильніше — ізометрія (метааналіз Edwards 2023), тому в дні ніг — стільчик біля стіни. Жим ногами й важкі присідання замінено гоблет-присіданнями: у жимі ногами найвищі стрибки тиску (MacDougall 1985). Без затримки дихання й відмови, видих на зусиллі. Біль у грудях, задишка, запаморочення — зупиніться. Погодьте з лікарем.",
        "Blood pressure, heart: strength training lowers blood pressure, isometrics most of all (Edwards 2023 meta-analysis), so leg days include a wall sit. The leg press and heavy squats are replaced with goblet squats: the leg press showed the highest blood pressure peaks (MacDougall 1985). No breath holding or failure; breathe out on the effort. Chest pain, breathlessness or dizziness — stop. Check with your doctor.",
      ),
    s.includes("vein") &&
      P(
        3,
        "При варикозе: упражнения на голень улучшают отток крови (Silva 2021), а тяжёлые приседы, становые тяги и прыжки исключены. Используйте компрессионный трикотаж по рекомендации врача.",
        "При варикозі: вправи на гомілку покращують відтік крові (Silva 2021), а важкі присідання, станові тяги й стрибки виключено. Використовуйте компресійний трикотаж за рекомендацією лікаря.",
        "With varicose veins: calf exercises improve blood flow (Silva 2021), while heavy squats, deadlifts and jumps are left out. Wear compression garments as your doctor recommends.",
      ),
    s.includes("diab") &&
      P(
        3,
        "При диабете: 2–3 силовые тренировки в неделю и регулярное кардио, не более 2 дней подряд без движения (ACSM 2022, ADA). На инсулине проверяйте сахар до и после занятия и держите под рукой быстрые углеводы. При ретинопатии исключите натуживание, при нейропатии регулярно осматривайте стопы. Режим согласуйте с врачом.",
        "При діабеті: 2–3 силові тренування на тиждень і регулярне кардіо, не більше 2 днів поспіль без руху (ACSM 2022, ADA). На інсуліні перевіряйте цукор до й після заняття та тримайте під рукою швидкі вуглеводи. При ретинопатії уникайте натужування, при нейропатії регулярно оглядайте стопи. Режим погодьте з лікарем.",
        "With diabetes: 2–3 strength workouts a week plus regular cardio, no more than 2 days in a row without activity (ACSM 2022, ADA). On insulin, check your blood sugar before and after training and keep fast carbs at hand. With retinopathy avoid straining; with neuropathy check your feet regularly. Agree the routine with your doctor.",
      ),
    D &&
      s.length &&
      (() => {
        const H = new Set();
        let c = 0;
        for (const f of D)
          for (const b of f.items || []) {
            const k = b.k,
              m = k && HMD[k];
            if (!m || H.has(k) || c >= 6) continue;
            H.add(k);
            const x = [...new Set(s.filter(T => m[T] != null).map(T => HMT[m[T]][n]))];
            x.length &&
              xs[k] &&
              (i.push({
                g: 3,
                s:
                  il(k)
                    .replace(/^(Кардио|Кардіо|Cardio): /, "")
                    .replace(/, (сек|sec)$/, "") +
                  ": " +
                  x.join("; "),
              }),
              c++);
          }
      })(),
    i
  );
}
