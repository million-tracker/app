const WR = t => {
    t = +t;
    if (!isFinite(t)) return t;
    /* plates 1.25 / 0.25: keep quarters, do not show 1.3 */ const q = Math.round(t * 4) / 4;
    if (Math.abs(t - q) < 0.011) return q;
    const r = Math.round(t * 2) / 2;
    return Math.abs(t - r) <= 0.15 ? r : Math.round(t * 10) / 10;
  },
  bt = t => WR(t),
  BwR = t => {
    t = +t;
    return isFinite(t) ? Math.round(t * 100) / 100 : t;
  },
  Jn = t => (qt() ? t / Gt : t),
  Z = () => (qt() ? "lb" : a("кг")),
  Nt = t => at(WR(t)),
  oe = t => at(Math.round(+t || 0)),
  Fn = t => String(Math.round(t * 100) / 100);
function Rn(t, e, n) {
  const s = n ? Math.round(bt(n) * 1e3) / 1e3 : qt() ? 5 : 2.5,
    i = Math.max(0, Math.round((bt(t.w) + e * s) / s) * s);
  t.w = Math.min(1e3, Math.round(Jn(i) * 1e3) / 1e3);
}
const ke = () => (qt() ? [2.5, 5, 10].map(t => t / Gt) : [1, 1.25, 2, 2.5, 5]),
  DBK = new Set(["srdl", "rlun", "fr", "gs", "drdl", "dbp", "idb", "dsp", "drow", "lun", "lat2", "bc", "hcurl", "otd", "bss", "stu"]),
  DbN = t => {
    const n = String(t || "")
      .trim()
      .toLowerCase();
    if (!n) return !1;
    if (/гантел|dumbbell/.test(n)) return !0;
    for (const k of DBK) if ((xs[k] || []).some(v => String(v).toLowerCase() === n)) return !0;
    return !1;
  },
  DbL = t => (DbN(t) ? '<span class="dbl">' + a("вес 1 гантели") + "</span>" : ""),
  Dn = x => (qt() ? 5 / Gt : x != null && DbN(o.ex[x]) ? 1 : 2.5),
  Bn = t => at(Math.round(bt(t) * 100) / 100) + " " + Z(),
  ie = Ea({
    ru: ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
    uk: ["січ", "лют", "бер", "квіт", "трав", "черв", "лип", "серп", "вер", "жовт", "лист", "груд"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  }),
  So = Ea({
    ru: ["вс", "пн", "вт", "ср", "чт", "пт", "сб"],
    uk: ["нд", "пн", "вт", "ср", "чт", "пт", "сб"],
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  }),
  Ee = Ea({
    ru: ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"],
    uk: ["Понеділок", "Вівторок", "Середа", "Четвер", "П’ятниця", "Субота", "Неділя"],
    en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  }),
  le = Ea({
    ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    uk: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
    en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  }),
  Mn = Ea({
    ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    uk: ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  });
function Ks(t) {
  const e = new Date();
  return (e.setHours(0, 0, 0, 0), e.setDate(e.getDate() - ((e.getDay() + 6) % 7) + t * 7), e);
}
function dt(t, e) {
  const n = new Date(t);
  return (n.setDate(n.getDate() + e), n);
}
const q = t => (
    (t = new Date(t)),
    t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0")
  ),
  z = t => {
    if (typeof t != "string") {
      DvBad("z", t);
      const d = new Date();
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }
    const [e, n, s] = t.split("-").map(Number);
    return new Date(e, n - 1, s);
  },
  mt = () => q(new Date()),
  en = t => o.plans.find(e => e.date === t && !e.who),
  La = t => {
    const e = z(t);
    return Ee[(e.getDay() + 6) % 7] + ", " + e.getDate() + " " + Mn[e.getMonth()];
  },
  E = t => {
    const e = z(t);
    return le[(e.getDay() + 6) % 7] + ", " + e.getDate() + " " + ie[e.getMonth()];
  },
  R = t => {
    const e = new Date(t),
      y = e.getFullYear();
    return e.getDate() + " " + ie[e.getMonth()] + (y && y !== new Date().getFullYear() ? " " + y : "");
  };
function V(t) {
  const e = Math.max(0, Math.floor(t / 1e3)),
    n = Math.floor(e / 3600),
    s = Math.floor((e % 3600) / 60),
    i = e % 60;
  return n
    ? n + ":" + String(s).padStart(2, "0") + ":" + String(i).padStart(2, "0")
    : String(s).padStart(2, "0") + ":" + String(i).padStart(2, "0");
}
const st = t => Math.max(1, Math.round(t / 6e4)),
  Mt = t => {
    const e = Math.max(1, Math.round(t / 6e4)),
      n = Math.floor(e / 60);
    return n ? n + a(" ч ") + String(e % 60).padStart(2, "0") + a(" мин") : e + a(" мин");
  },
  St = t => {
    const e = Math.max(0, Math.round(t));
    return Math.floor(e / 60) + ":" + String(e % 60).padStart(2, "0");
  };
function Wt(t) {
  const e = new Map();
  for (let n = 1; n < t.length; n++) {
    const s = t[n - 1][4],
      i = t[n][4];
    s != null && i != null && i >= s && e.set(t[n], i - s);
  }
  return e;
}
function ne(t, e, n, s) {
  if (!t || !t.length) return "";
  const i = ye(t, n),
    l = Le((s || t).map(u => e && e.get(u))),
    r = t.map(u => u[4]).filter(u => u != null);
  let c = r.length > 1 ? Math.max(...r) - Math.min(...r) : 0;
  const p = e && e.get((s || t)[0]);
  (p != null && p <= 1200 && (c += p), r.length && (c += 45));
  const d = [a("рабочих подходов") + " <b>" + i.n + "</b>"];
  return (
    i.t > 0 && d.push(a("тоннаж") + " <b>" + oe(i.t) + " " + Z() + "</b>"),
    c > 0 && d.push(a("время") + " <b>" + St(c) + "</b>"),
    l && d.push(a("средний отдых") + " <b>" + St(l.avg) + "</b>"),
    '<div class="exsum">' + d.join(" · ") + "</div>"
  );
}
function ge(t, e, n) {
  const s = [].concat(...t).sort((i, l) => (i[4] || 0) - (l[4] || 0));
  return ne(s, e, n, t[0] || []);
}
function Me(t, e) {
  if (!t || !t.length) return "";
  let n = 0;
  const s = [];
  for (const c of t) n += (+c[0] || 0) * (+c[1] || 0);
  for (const c of e || t) c[2] != null && s.push(+c[2]);
  const i = Le(s),
    l = (i ? i.tot : 0) + 45,
    r = [a("рабочих подходов") + " <b>" + t.length + "</b>"];
  return (
    n > 0 && r.push(a("тоннаж") + " <b>" + oe(n) + " " + Z() + "</b>"),
    i && r.push(a("время") + " <b>" + St(l) + "</b>", a("средний отдых") + " <b>" + St(i.avg) + "</b>"),
    '<div class="exsum">' + r.join(" · ") + "</div>"
  );
}
function Le(t) {
  const e = t.filter(s => s != null && s <= 1200);
  if (!e.length) return null;
  const n = e.reduce((s, i) => s + i, 0);
  return { avg: n / e.length, tot: n, n: e.length };
}
function k(t) {
  try {
    if (!B || !B.HapticFeedback) return;
    t === "ok" ? B.HapticFeedback.notificationOccurred("success") : B.HapticFeedback.impactOccurred(t || "light");
  } catch {}
}
const Xn = /г[оа]?р[оа]?в[иі]трон|гр[ае]в[иі]трон|gravitron|assisted|с\s+противовесом|з\s+противагою|counterweight|в\s+противовесе/i,
  ra = t => Xn.test(String(t || ""));
function nn(t, e, n, s) {
  return ((e = +e || 0), ra(t) ? ((n = s ? +n || 0 : +n || +o.bw || 0), n > 0 ? Math.max(0, n - e) : 0) : e);
}
function Sn(t, e, n) {
  return ra(t)
    ? ((n = +n || +o.bw || 0),
      '<div class="asnote">⚖️ ' +
        (n > 0
          ? e > 0
            ? a("Противовес ") +
              Nt(e) +
              " " +
              Z() +
              " " +
              a("→ вы поднимаете ≈ ") +
              Nt(Math.max(0, n - e)) +
              " " +
              Z() +
              " " +
              a("(ваш вес ") +
              Nt(n) +
              " " +
              Z() +
              ")"
            : a("Вес на стеке — это противовес: он помогает. Поднимаете вы свой вес минус противовес.")
          : a(
              "Это тренажёр с противовесом. Укажите свой вес (Історія → «Ваша вага») — тогда тоннаж посчитается как ваш вес минус противовес.",
            )) +
        "</div>")
    : "";
}
function ls(t, e) {
  const n = t.order || [],
    s = n.indexOf(e),
    i = Qn(t.sets),
    l = t.fin || [],
    r = c => {
      if (c === e || l.includes(c)) return !1;
      const p = n.indexOf(c);
      if (p >= 0 && s >= 0 && p < s && (i.get(c) || []).length) return !1;
      const d = t.plan ? t.plan.find(h => h.x === c) : null,
        u = (i.get(c) || []).filter(h => !h[3]).length;
      return ce(o.ex[c]) ? !(i.get(c) || []).length : d ? u < d.s.filter(h => !h[2]).length : !u;
    };
  for (let c = 1; c <= n.length; c++) {
    const p = n[(s + c) % n.length];
    if (r(p)) return p;
  }
  return null;
}
function ye(t, e) {
  let n = 0,
    s = 0;
  for (const i of t) i[3] || (n++, (s += nn(o.ex[i[0]], i[1], e) * i[2]));
  return { n, t: s };
}
const Oa = t => Math.max(0, (t.pa || Date.now()) - t.s - (t.pt || 0));
function ca(t) {
  const e = t.bw || o.bw;
  if (!e) return null;
  const n = t.met || o.met;
  return Math.round(n * e * ((t.e ? t.e - t.s : Oa(t)) / 36e5));
}
const vi = t => (t == null ? "" : "≈" + at(t) + a(" ккал"));
function Qn(t) {
  const e = new Map();
  for (const n of t) (e.has(n[0]) || e.set(n[0], []), e.get(n[0]).push(n));
  return e;
}
function Nn(t, e) {
  const n = i => {
      for (let l = i.length - 1; l >= 0; l--) {
        const r = i[l];
        if (r[0] === t && !r[3]) return r;
      }
      return null;
    },
    s = e ?? ((o.act && o.act.who) || null);
  if (o.act && e == null) {
    const i = n(o.act.sets);
    if (i) return i;
  }
  if (s) {
    const i = (o.ex[t] || "").toLowerCase(),
      l = o.reps.filter(r => I(Qt(r), s)).sort((r, c) => (r.d < c.d ? 1 : r.d > c.d ? -1 : (c.at || 0) - (r.at || 0)));
    for (const r of l) {
      const c = (r.e || []).find(d => String(d[0] || "").toLowerCase() === i),
        p = c && (c[1] || []).filter(d => d && d[0] != null);
      if (p && p.length) {
        const d = p[p.length - 1];
        return [t, +d[0] || 0, +d[1] || 0];
      }
    }
    return null;
  }
  for (const i of o.hist) {
    const l = n(i.sets);
    if (l) return l;
  }
  return null;
}
function pn(t) {
  if (!o.draft[t]) {
    const _a = o.act,
      _p = _a && _a.plan && _a.plan.find(x => x.x === t);
    if (_p) {
      const q = _p.s[_a.sets.filter(x => x[0] === t).length] || _p.s[_p.s.length - 1] || [0, 10];
      o.draft[t] = { w: q[0] > 0 ? q[0] : 0, r: q[1] || 10, wu: q[2] || 0 };
    } else {
      const e = Nn(t);
      o.draft[t] = { w: e ? e[1] : 20, r: e ? e[2] : 10, wu: !1 };
    }
  }
  return o.draft[t];
}
const xi = (t, e, n) => (n ? (e >= n[1] && (!(n[0] > 0) || t >= n[0] - 0.01) ? " ok" : " low") : "");
function dr(t, e, n, s) {
  let i = 0,
    l = 0;
  const r = s ? s.filter(d => !d[2]) : null,
    c = s ? s.filter(d => d[2]) : null;
  return t
    .map(d => {
      const u = d[3] === 2 ? a("П") : d[3] ? a("Р") : String(++i),
        h = e && e.get(d),
        m = n ? "button" : "span",
        f = s ? xi(d[1], d[2], d[3] ? c[l++] : r[i - 1]) : "";
      return (
        "<" +
        m +
        ' class="chip' +
        (d[3] === 2 ? " lu" : d[3] ? " wu" : "") +
        (d[5] ? " hasc" : "") +
        f +
        '"' +
        (n ? ' data-a="setc" data-x="' + o.act.sets.indexOf(d) + '" data-sw="' + d[0] + ":" + t.indexOf(d) + '" data-swa="sdel"' : "") +
        ' title="' +
        (d[3] === 2 ? a("Подводящий подход") : d[3] ? a("Разминочный подход") : a("Рабочий подход ") + i) +
        (h != null ? a(", отдых перед ним ") + St(h) : "") +
        (d[5] ? " · " + y(d[5]) : "") +
        '"><i>' +
        u +
        "</i>" +
        CwL(d[1]) +
        "<b>×</b>" +
        d[2] +
        (h != null ? "<s>" + St(h) + "</s>" : "") +
        "</" +
        m +
        ">"
      );
    })
    .join("");
}
function ki(t) {
  let e = 0;
  const n = [];
  for (const s of t) {
    const i = s[3] === 2 ? a("П") : s[3] ? a("Р") : String(++e);
    s[5] && n.push("<li><b>" + i + "</b> · " + y(s[5]) + "</li>");
  }
  return n.length ? '<ul class="clist">' + n.join("") + "</ul>" : "";
}
const lp = [
    [25, "#D3382B", 100],
    [20, "#2563EB", 100],
    [15, "#E3B000", 90],
    [10, "#1D9452", 80],
    [5, "#F4F4F2", 62],
    [2.5, "#D3382B", 48],
    [1.25, "#A3A8B1", 40],
  ],
  rp = [
    [45, "#2563EB", 100],
    [35, "#E3B000", 92],
    [25, "#1D9452", 84],
    [10, "#F4F4F2", 62],
    [5, "#D3382B", 48],
    [2.5, "#A3A8B1", 40],
  ],
  ja = (() => {
    try {
      return JSON.parse(localStorage.getItem("tb_exk") || "{}");
    } catch {
      return {};
    }
  })();
function pr(t) {
  const e = ja[o.ex[t]];
  if (e) return e.split(":")[0];
  const n = (o.ex[t] || "").toLowerCase();
  return /тренаж|блок|кроссовер|кросовер|пек.?дек|гравитрон|гравітрон|хаммер|смит|сміт|machine|cable|pulldown|pec deck|leg press|жим ног|сгибани.*ног|разгибани.*ног|згинан.*ніг|розгинан.*ніг|разведени.*ног|сведени.*ног|розведен.*ніг|зведен.*ніг|тяга.*(верх|ниж|горизонт)/.test(
    n,
  )
    ? "stack"
    : /гантел|dumbbell|гир|kettlebell|подтяг|підтяг|отжим|віджим|брус|планк|стульчик|стільчик|wall sit|пресс|прес\b|plank|push.?up|pull.?up/.test(
          n,
        )
      ? "none"
      : "bar";
}
function ur(t) {
  const e = ja[o.ex[t]],
    n = e && +e.split(":")[1];
  return n > 0 ? n : qt() ? 10 / Gt : 5;
}
/* owner 12.12: «N трен.» — en «1 workout», «2 workouts» (was «1 workouts»); ru/uk keep the abbreviation */ function TrS(x, n) {
  return Q === "en" && Math.abs(+n) === 1 ? String(x).replace(/\bworkouts\b/, "workout") : x;
}
function TrN(n, k) {
  return n + " " + TrS(a(k || "трен."), n);
}
function hr(t, e, n, s) {
  t = Math.abs(t) % 100;
  const i = t % 10;
  return t > 10 && t < 20 ? s : i === 1 ? e : i >= 2 && i <= 4 ? n : s;
}
function cp(t, e) {
  const n = ur(e),
    s = Math.max(0, Math.round(t / n)),
    i = Math.round(bt(n) * 100) / 100,
    l = Math.max(16, Math.min(30, Math.ceil(s / 2) * 2)),
    r = Math.min(s, l),
    c = Q === "en" ? (s === 1 ? "plate" : "plates") : hr(s, "плитка", "плитки", "плиток");
  return (
    '<div class="plates"><div class="wstack" aria-hidden="true">' +
    Array.from({ length: l }, (p, d) => '<i class="' + (d < r ? "on" : "") + '"></i>').join("") +
    '</div><span class="pl-note">≈ <b>' +
    s +
    " " +
    c +
    "</b> " +
    a("по") +
    " " +
    at(i) +
    " " +
    Z() +
    (s > l ? " ↑" : "") +
    "<br>" +
    a("Нажмите, чтобы поменять вес плитки") +
    '</span><button class="pl-kind" data-a="exk" data-x="' +
    e +
    '">' +
    a("Тренажёр") +
    " ⇄</button></div>"
  );
}
