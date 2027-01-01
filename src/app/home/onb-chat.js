/* First entry «Тренироваться самому» as a chat with the Million coach (owner 01.01.2027, rules: docs/zones/design-i18n.md «First entry chat»).
   Nothing is counted here: the norm = Ih (Sc → sd → Mz), the program = Cc (Ec), the plans go to the calendar through GmPut, the profile through PrS.
   The answers and the step live in localStorage.tb_ob ({v:1, s, …}); after «Готово» only {v:1, dn:1, at} stays. Only for the person himself («Для себе»). */
const ObS = ["name", "body", "bmr", "act", "goal", "pace", "norm", "lvl", "cnt", "days", "start", "place", "health", "prog", "cal"],
  ObG1 = { name: 0, body: 1, bmr: 1, act: 2, goal: 3, pace: 3, norm: 3 },
  ObG2 = { lvl: 0, cnt: 1, days: 1, start: 1, place: 2, health: 3, prog: 4, cal: 4 },
  ObIc = {
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.3-3.9 4.2-5.8 7.5-5.8s6.2 1.9 7.5 5.8"/>',
    body: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 9a5 5 0 0 1 7 0M12 9.5l1.6 2.6"/>',
    act: '<path d="M3 12.5h4l2.5-6 4.5 12 2.5-6H21"/>',
    goal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    loss: '<path d="M3.5 7l6 6 4-4 7 7"/><path d="M15 16h5.5v-5.5"/>',
    keep: '<path d="M4 9.5h16M4 14.5h16"/>',
    mass: '<path d="M3.5 17l6-6 4 4 7-7"/><path d="M15 8h5.5v5.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    lvl: '<path d="M5 19v-4M12 19V10M19 19V5"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
    gym: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
  },
  ObSv = (k, z) =>
    '<svg viewBox="0 0 24 24" width="' +
    z +
    '" height="' +
    z +
    '" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ObIc[k] +
    "</svg>",
  /* inline texts of this screen: [ru, uk, en] */
  ObL = (r, u, e) => (Q === "uk" ? u : Q === "en" ? e : r),
  /* count + word: ru/uk forms 1, 2–4, 5+; en 1, many */
  ObN = (n, r, u, e) => n + " " + (Q === "en" ? e[n === 1 ? 0 : 1] : hr(n, ...(Q === "uk" ? u : r))),
  ObTm = n => ObN(n, ["раз", "раза", "раз"], ["раз", "рази", "разів"], ["time", "times"]),
  ObWk = n => ObN(n, ["тренировка", "тренировки", "тренировок"], ["тренування", "тренування", "тренувань"], ["workout", "workouts"]),
  ObYr = n => (Q === "en" ? n + " years" : ObN(n, ["год", "года", "лет"], ["рік", "роки", "років"]));
let OB = null,
  ObM0 = [],
  ObB = 1,
  ObT = 0,
  ObDc = null,
  ObRo = null,
  /* the month calendar of «Выбрать дату» {y, m}; ObLt = 1: the chosen day has passed, the question is asked again */
  ObCz = null,
  ObLt = 0;
function ObSave() {
  OB.at = Date.now();
  try {
    localStorage.setItem("tb_ob", JSON.stringify(OB));
  } catch {}
}
function ObGet() {
  try {
    const t = JSON.parse(localStorage.getItem("tb_ob") || "null");
    return DvO(t) ? t : null;
  } catch {
    return null;
  }
}
/* started and not finished: the card «Ваш старт в Million» offers to go on */
function ObUn() {
  const t = ObGet();
  return t && !t.dn && t.s ? t : null;
}
/* the chat has added its program and waits for the last answer (reminder): the guide «Начать» must not cover «Продолжить». A program made in another way → the guide works */
function ObCl() {
  const t = ObUn();
  return !!(t && t.gid && o.plans.some(p => p.gen === t.gid && !p.who));
}
function ObNew() {
  const P = PrG(),
    nm =
      String(Wa().first_name || "")
        .trim()
        .split(/\s+/)[0] || "";
  OB = { v: 1, s: "name", nm: P.nm || Y(nm, 30), u: "kg", st: 1, lvl: 0, n: 3, n0: 3, wd: wc[3].slice() };
  P.nm || (OB.tg = nm ? 1 : 0);
  for (const [k, f] of [
    ["sex", "sex"],
    ["age", "age"],
    ["h", "h"],
    ["wt", "w"],
  ])
    P[f] && (OB[k] = String(P[f]));
}
/* ---- answers → numbers ---- */
function ObKg() {
  const v = parseFloat(String(OB.wt ?? "").replace(",", "."));
  return PrV("w", OB.u === "lb" ? v / Gt : v);
}
const ObAge = () => (+PrV("age", OB.age) >= 16 ? PrV("age", OB.age) : null),
  ObHg = () => PrV("h", OB.h),
  ObBd = () => !!(PrV("sex", OB.sex) && ObAge() && ObHg() && ObKg()),
  /* weight loss is not offered: BMI < 18.5 (WHO, adults) → "bmi", under 18 → "age" */
  ObNo = () => (+ObAge() < 18 ? "age" : +ObKg() / (+ObHg() / 100) ** 2 < 18.5 ? "bmi" : "");
/* the fields «Харчування» reads from tb_food: the same numbers there and here */
function ObF(tr, pc) {
  let gi = [];
  try {
    const f = JSON.parse(localStorage.getItem("tb_food") || "{}");
    Array.isArray(f.gi) && (gi = f.gi);
  } catch {}
  const st = +OB.st || 0;
  return {
    sex: OB.sex,
    age: ObAge(),
    h: ObHg(),
    w: ObKg(),
    act: st,
    steps: String(nh[st]),
    tr: Math.min(6, tr),
    int: hl(),
    goal: OB.goal || "keep",
    pace: OB.goal === "loss" ? pc || +OB.pace || 15 : "",
    gi,
    _who: null,
  };
}
const ObC = (tr, pc) => Ih(ObF(tr, pc));
/* paces whose norm is not below the basal metabolic rate */
function ObPc() {
  const e = Sc(ObF(0, 10));
  return PcL.filter(p => e && e.tdee * (1 - p / 100) >= e.bmr);
}
function ObPn() {
  const L = ObPc();
  L.includes(+OB.pace) || (OB.pace = L.includes(15) ? 15 : L[L.length - 1] || 10);
}
/* kilograms → the unit the person picked, one decimal */
const ObWu = k => PcR(OB.u === "lb" ? k * Gt : k),
  ObU = () => (OB.u === "lb" ? "lb" : a("кг")),
  ObWT = () => ObWu(ObKg()) + " " + ObU(),
  ObPl = () => !!OB.gid && o.plans.some(p => p.gen === OB.gid && !p.who);
/* the profile of the generator («Million складе» opens later with the same answers) */
function ObGen() {
  o.gen && o.gen.who == null && o.home !== "coach" ? GPK(o.gen) : on();
  const t = o.gen;
  delete t.who;
  delete t.lock;
  Object.assign(t, {
    goal: OB.goal === "keep" ? "recomp" : OB.goal,
    sex: OB.sex,
    age: ObAge(),
    h: ObHg(),
    w: ObKg(),
    act: +OB.st || 0,
    steps: String(nh[+OB.st || 0]),
    lvl: +OB.lvl || 0,
    days: OB.wd.length,
    wd: OB.wd.slice(),
    weeks: 4,
    wa: 4,
    mode: "auto",
    home: +OB.pl || 0,
    /* an old «Есть турник» must not bring pull-ups: the chat does not ask about a bar */
    bar: !1,
    health: (OB.hl || []).slice(),
    split: "",
    sa: 1,
    sch: "wd",
    /* «Первая тренировка» of the generator: the same field and the same schedule (gSch) */
    st: OB.sd || "",
    ovr: null,
    swap: {},
  });
  Pt();
  return t;
}
/* the nearest training day by the generator's own rule (from tomorrow after 21:00) */
function ObNr() {
  const t = { wd: OB.wd.length ? OB.wd : wc[3], days: 1, weeks: 1, st: "" };
  const S = gSch(t, ["x"], gS0(t));
  return S.length ? q(S[0].d) : mt();
}
const ObLa = () => !(OB.sd >= mt()),
  ObMx = () => q(dt(new Date(), 60)),
  ObFd = d => Ee[(z(d).getDay() + 6) % 7] + ", " + z(d).getDate() + " " + Mn[z(d).getMonth()];
const ObSg = () => JSON.stringify([OB.goal, OB.sex, ObAge(), ObHg(), ObKg(), OB.st, OB.lvl, OB.wd, OB.pl, OB.hl, OB.sd || ""]);
function ObD() {
  const g = ObSg() + mt() + Q;
  if (!ObDc || ObDc.g !== g) ObDc = { g, d: Cc(ObGen()) };
  return ObDc.d;
}
/* norm → «Харчування»: the inputs of the calculation and the daily target; the menu and a coach's menu are not touched.
   OB.nt = {t: [k, p, f, c] the target the chat has put, g: the food goal it has put}: a target or a goal the person (or a coach) changed since then is not the chat's any more.
   f = 1: the step «norm» / «cal» is reached with new answers, the target is written anyway */
const ObTq = m => (m && m.t && m.t.k ? [m.t.k, m.t.p, m.t.f, m.t.c].map(v => +v || 0) : null),
  ObOw = m => !!OB.nt && !m.from && String(ObTq(m)) === String(OB.nt.t || null);
function ObFj(f) {
  let j = {};
  try {
    j = JSON.parse(localStorage.getItem("tb_food") || "{}") || {};
  } catch {}
  f(j);
  try {
    localStorage.setItem("tb_food", JSON.stringify(j));
  } catch {}
  o._calc && !o._calc._who && (o._calc = null);
}
function ObNorm(f) {
  /* workouts of the program that is in the calendar, not of the days marked after it */
  const F = ObF(ObPl() ? OB.tr || OB.wd.length : 0),
    e = Ih(F);
  if (!e) return;
  ObFj(j => {
    for (const k of ["sex", "age", "h", "w", "act", "steps", "tr", "int", "goal"]) j[k] = F[k];
    F.pace ? (j.pace = F.pace) : delete j.pace;
    /* «Поддержание» = «Рекомпозиция» in the generator: gmake leaves this food goal while the program goal stays the same */
    F.goal === "keep" ? (j.gk = "recomp") : delete j.gk;
  });
  const t = [e.k, e.p, e.f, e.c],
    nt = OB.nt;
  OB.nt = { t: (nt && nt.t) || null, g: F.goal };
  if (!o.mp) return;
  const nw = !o.mp.me,
    m = o.mp.me || (o.mp.me = ba("me"));
  if (m.from || !(f || ObOw(m))) return;
  OB.nt.t = t;
  if (String(ObTq(m)) === String(t)) return;
  m.t = { k: e.k, p: e.p, f: e.f, c: e.c };
  nw ? mn(m) : eo(m);
}
/* an early answer changed after the norm was saved: «Харчування» follows at once; without a goal (fat loss is not available any more) or with an unfinished number the old norm goes away,
   the calculator takes «Поддержание» (an empty goal would bring back «loss» from the generator profile) */
function ObSy() {
  if (!OB.nt) return;
  if (ObBd() && ObOk("goal")) {
    OB.goal === "loss" && ObPn();
    return ObNorm();
  }
  ObFj(j => {
    if (j.goal !== OB.nt.g) return;
    j.goal = OB.nt.g = "keep";
    delete j.pace;
    delete j.gk;
  });
  const m = o.mp && o.mp.me;
  if (!m || !ObOw(m) || !m.t) return;
  m.t = OB.nt.t = null;
  eo(m);
}
/* ---- texts ---- */
const ObB1 = (t, s) => '<div class="obb">' + t + (s ? '<small class="obs">' + s + "</small>" : "") + "</div>",
  ObMe = t => '<div class="obme">' + t + "</div>",
  /* «7–8 тыс.» stays on one line */
  ObNb = s => s.replace(/(\d)–(\d+)k? ?/g, x => "<nobr>" + x.trim() + "</nobr>" + (/ $/.test(x) ? "&nbsp;" : "")),
  ObCd = (ic, t, s) =>
    '<div class="obc obci"><span class="obr">' + ObSv(ic, 28) + "</span><div><b>" + t + "</b><small>" + ObNb(s) + "</small></div></div>",
  ObNm = () => y(HVoc(OB.nm)),
  ObAc = () => [
    [
      ObL("Низкая", "Низька", "Low"),
      ObL("Низкая активность", "Низька активність", "Low activity"),
      ObL("до 5 тыс. шагов", "до 5 тис. кроків", "up to 5k steps"),
      ObL(
        "Большую часть дня сидите: до 5 тыс. шагов.",
        "Більшу частину дня сидите: до 5 тис. кроків.",
        "You sit most of the day: up to 5k steps.",
      ),
    ],
    [
      ObL("Средняя", "Середня", "Medium"),
      ObL("Средняя активность", "Середня активність", "Medium activity"),
      ObL("≈ 7–8 тыс. шагов", "≈ 7–8 тис. кроків", "≈ 7–8k steps"),
      ObL(
        "Сидячая работа, но каждый день ходите: 7–8 тыс. шагов.",
        "Сидяча робота, але щодня ходите: 7–8 тис. кроків.",
        "A desk job, but you walk every day: 7–8k steps.",
      ),
    ],
    [
      ObL("Высокая", "Висока", "High"),
      ObL("Высокая активность", "Висока активність", "High activity"),
      ObL("≈ 10–12 тыс. шагов", "≈ 10–12 тис. кроків", "≈ 10–12k steps"),
      ObL(
        "Много двигаетесь: 10–12 тыс. шагов в день.",
        "Багато рухаєтеся: 10–12 тис. кроків на день.",
        "You move a lot: 10–12k steps a day.",
      ),
    ],
    [
      ObL("Очень высокая", "Дуже висока", "Very high"),
      ObL("Очень высокая активность", "Дуже висока активність", "Very high activity"),
      ObL("от 15 тыс. шагов", "від 15 тис. кроків", "15k steps and more"),
      ObL(
        "Работа на ногах или долгие прогулки: от 15 тыс. шагов.",
        "Робота на ногах або довгі прогулянки: від 15 тис. кроків.",
        "On your feet at work or long walks: 15k steps and more.",
      ),
    ],
  ],
  ObGl = () => ({
    loss: [
      ObL("Похудение", "Схуднення", "Lose fat"),
      ObL(
        "Жир уходит, когда едите чуть меньше, чем тратите.",
        "Жир іде, коли їсте трохи менше, ніж витрачаєте.",
        "Fat goes when you eat a little less than you burn.",
      ),
    ],
    keep: [
      ObL("Поддержание", "Підтримка", "Maintain"),
      ObL(
        "Вес остаётся, а тело крепнет: едите столько, сколько тратите.",
        "Вага лишається, а тіло міцнішає: їсте стільки, скільки витрачаєте.",
        "Your weight stays and your body gets stronger: you eat as much as you burn.",
      ),
    ],
    mass: [
      ObL("Набор", "Набір", "Gain"),
      ObL(
        "Мышцам нужны тренировки и немного больше еды, чем тратите.",
        "М’язам потрібні тренування й трохи більше їжі, ніж витрачаєте.",
        "Muscles need training and a little more food than you burn.",
      ),
    ],
  }),
  ObPt = () => ({
    10: [
      ObL("Бережно", "Бережно", "Gentle"),
      ObL("Медленнее, зато легко держать.", "Повільніше, зате легко тримати.", "Slower, but easy to keep up."),
    ],
    15: [
      ObL("Оптимально", "Оптимально", "Optimal"),
      ObL("Баланс между темпом и самочувствием.", "Баланс між темпом і самопочуттям.", "A balance of pace and how you feel."),
    ],
    20: [
      ObL("Быстрее", "Швидше", "Faster"),
      ObL("Для опытных и дисциплинированных.", "Для досвідчених і дисциплінованих.", "For the experienced and disciplined."),
    ],
  }),
  ObLv = () => [
    [
      ObL("Новичок", "Новачок", "Beginner"),
      ObL("стаж до 1 года или давно не тренировались", "стаж до 1 року або давно не тренувались", "under 1 year or a long break"),
    ],
    [ObL("Средний", "Середній", "Intermediate"), ObL("стаж 1–3 года", "стаж 1–3 роки", "1–3 years of training")],
    [ObL("Опытный", "Досвідчений", "Advanced"), ObL("стаж от 3 лет", "стаж від 3 років", "3 years and more")],
  ],
  ObCn = () => [
    [2, ObL("мало времени", "мало часу", "short on time")],
    [
      3,
      +OB.lvl
        ? ObL("с днём отдыха между", "з днем відпочинку між", "with a rest day between")
        : ObL("советую новичку", "радимо новачку", "good for a beginner"),
    ],
    [4, ObL("верх и низ тела отдельно", "верх і низ тіла окремо", "upper and lower body apart")],
    [5, ObL("почти каждый день", "майже щодня", "almost every day")],
  ],
  ObPp = () => [
    [ObL("Зал", "Зал", "Gym"), ObL("тренажёры, штанга, гантели", "тренажери, штанга, гантелі", "machines, barbell, dumbbells")],
    [
      ObL("Дома с гантелями", "Вдома з гантелями", "At home with dumbbells"),
      ObL("нужны только гантели", "потрібні лише гантелі", "only dumbbells needed"),
    ],
    [
      ObL("Дома без оборудования", "Вдома без обладнання", "At home, no equipment"),
      ObL("упражнения с весом тела", "вправи з вагою тіла", "bodyweight exercises"),
    ],
  ],
  /* weekdays in «Предлагаю …» (accusative) */
  ObWa = () =>
    ObL(
      "понедельник,вторник,среду,четверг,пятницу,субботу,воскресенье",
      "понеділок,вівторок,середу,четвер,п’ятницю,суботу,неділю",
      "Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday",
    ).split(","),
  ObNone = () => ObL("Нет ограничений", "Немає обмежень", "No limits"),
  ObHn = () => Xu.filter(x => (OB.hl || []).includes(x[0])).map(x => a(x[1]));
/* the days in the coach's message are his own proposal; days the person marked himself are named as his choice (p0 = the days when the step was opened) */
const ObP0 = () => [OB.p0, wc[OB.n0], OB.wd, wc[3]].find(x => Array.isArray(x) && x.length),
  ObDf = () => String(ObP0()) === String(wc[OB.n0]);
function ObJn(L) {
  const n = L.length;
  if (n < 2) return L.join("");
  const l = L[n - 1],
    u = Q === "uk" ? (/[аеєиіїоуюяАЕЄИІЇОУЮЯ]$/.test(L[n - 2]) && !/^[йіїєюя]/i.test(l) ? " й " : " і ") : Q === "en" ? " and " : " и ";
  return L.slice(0, -1).join(", ") + u + l;
}
/* the advice «3 times» is true for the program LvP gives: men of the first two levels — full body A/B/C; women — two full-body / lower days and an upper day; advanced — days of different load */
function ObAd() {
  return +OB.lvl === 2
    ? ObL(
        "Начните с <b>3</b>: за неделю нагрузим всё тело, а между тренировками есть день отдыха.",
        "Почніть із <b>3</b>: за тиждень навантажимо все тіло, а між тренуваннями є день відпочинку.",
        "Start with <b>3</b>: the whole body gets its load in a week, with a rest day between workouts.",
      )
    : OB.sex === "f"
      ? ObL(
          "Советую <b>3</b>: каждая мышца работает 2–3 раза в неделю, а между тренировками есть день отдыха.",
          "Раджу <b>3</b>: кожен м’яз працює 2–3 рази на тиждень, а між тренуваннями є день відпочинку.",
          "I suggest <b>3</b>: every muscle works 2–3 times a week, with a rest day between workouts.",
        )
      : ObL(
          "Советую <b>3</b>: каждая мышца работает трижды в неделю, а между тренировками есть день отдыха.",
          "Раджу <b>3</b>: кожен м’яз працює тричі на тиждень, а між тренуваннями є день відпочинку.",
          "I suggest <b>3</b>: every muscle works three times a week, with a rest day between workouts.",
        );
}
function ObGa(e) {
  const p = Math.round((e.p * 400) / e.k),
    f = Math.round((e.f * 900) / e.k),
    P = [p, f, 100 - p - f],
    pt = d => [125 + 112 * Math.cos((d * Math.PI) / 180), 126 - 112 * Math.sin((d * Math.PI) / 180)].map(v => v.toFixed(1)).join(" ");
  let g = 180,
    s = "";
  P.forEach((v, i) => {
    const b = g - (162 * v) / 100;
    s += '<path class="obg' + i + '" d="M' + pt(g) + "A112 112 0 0 1 " + pt(b) + '"/>';
    g = b - 9;
  });
  return (
    '<div class="obc"><div class="obga"><svg viewBox="0 0 250 138" fill="none" stroke-width="16" stroke-linecap="round" aria-hidden="true">' +
    s +
    "</svg><div><b>" +
    et(e.k) +
    "</b><span>" +
    ObL("ккал в день", "ккал на день", "kcal a day") +
    '</span></div></div><div class="obm3">' +
    [
      [ObL("Белки", "Білки", "Protein"), e.p],
      [ObL("Жиры", "Жири", "Fat"), e.f],
      [ObL("Углеводы", "Вуглеводи", "Carbs"), e.c],
    ]
      .map(
        (x, i) =>
          '<div><i class="obg' + i + '"></i><b>' + x[1] + " " + a("г") + "</b><span>" + x[0] + "</span><em>" + P[i] + " %</em></div>",
      )
      .join("") +
    "</div></div>"
  );
}
/* expected change a week: fat loss — from the deficit itself (the same number as od() in «Харчування»), gain — the healthy range of od() */
function ObTp(e) {
  const nx = ObL(
      " Дальше составим программу и добавим к норме тренировки.",
      " Далі складемо програму й додамо до норми тренування.",
      " Next we’ll build a program and add your workouts to the target.",
    ),
    wk = ObL(" в неделю.", " на тиждень.", " a week."),
    ab = ObL("Ориентировочно ", "Орієнтовно ", "Roughly ");
  if (OB.goal === "loss") return ab + "−" + ObWu(PcK(e)) + " " + ObU() + wk + nx;
  if (OB.goal === "mass") {
    const [x, v] = Nh("mass", e.E.w, e.E.h).map(ObWu);
    return ab + "+" + (x === v ? v : x + "–" + v) + " " + ObU() + wk + nx;
  }
  return (
    ObL("Вес будет держаться примерно на месте.", "Вага триматиметься приблизно на місці.", "Your weight will stay about the same.") + nx
  );
}
const ObRp = i => {
    if (i.cardio) return y(String(i.c || "").split(/ · |:/)[0]);
    const s = i.s.filter(x => !x[2]),
      r = s.map(x => +x[1] || 0),
      n = Math.min(...r),
      m = Math.max(...r);
    return s.length + " × " + (n === m ? m : n + "–" + m);
  },
  ObNp = n => String(n || "").replace(/^(Тиж\.|Нед\.|Wk) \d+ · /, ""),
  ObDy = d =>
    d === mt()
      ? ObL("сегодня", "сьогодні", "today")
      : d === q(dt(new Date(), 1))
        ? ObL("завтра", "завтра", "tomorrow")
        : E(d).toLowerCase();
function ObPg() {
  const D = ObD(),
    S = D.filter(x => !x.cardio),
    c = D.length - S.length,
    hl = ObHn(),
    f = S[0];
  return [
    ObB1(
      ObL("Готово, ", "Готово, ", "Done, ") +
        ObNm() +
        ObL("! Программа на 4 недели: ", "! Програма на 4 тижні: ", "! A 4-week program: ") +
        ObWk(S.length) +
        (c ? ObL(" и ", " і ", " and ") + c + ObL(" кардио", " кардіо", c === 1 ? " cardio session" : " cardio sessions") : "") +
        "." +
        (c || S.some(x => x.items.some(i => i.cardio))
          ? OB.goal === "loss"
            ? ObL(
                " Кардио добавил, потому что ваша цель — похудение.",
                " Кардіо додав, бо ваша мета — схуднення.",
                " I added cardio because your goal is fat loss.",
              )
            : ObL(
                " Короткое кардио добавил для сердца и выносливости.",
                " Коротке кардіо додав для серця й витривалості.",
                " I added short cardio for your heart and endurance.",
              )
          : "") +
        (hl.length
          ? ObL(" Учёл ограничения: ", " Врахував обмеження: ", " I took your limits into account: ") + y(hl.join("; ").toLowerCase()) + "."
          : ""),
    ),
    f
      ? '<div class="obc"><span class="obcap">' +
        ObL("Первая тренировка", "Перше тренування", "First workout") +
        " · " +
        ObDy(f.date) +
        '</span><b class="obpn">' +
        y(ObNp(f.name)) +
        '</b><div class="obex">' +
        f.items.map(i => "<div><span>" + y(i.name) + "</span><b>" + ObRp(i) + "</b></div>").join("") +
        "</div></div>"
      : "",
    ObB1(
      c || (f && f.items.some(i => i.cardio))
        ? ObL(
            "Любое упражнение можно заменить, а кардио — удалить.",
            "Будь-яку вправу можна замінити, а кардіо — видалити.",
            "You can swap any exercise and remove the cardio.",
          )
        : ObL("Любое упражнение можно заменить.", "Будь-яку вправу можна замінити.", "You can swap any exercise."),
    ),
  ];
}
function ObCa() {
  const L = o.plans.filter(p => p.gen === OB.gid && !p.who).sort((x, v) => (x.date < v.date ? -1 : 1));
  if (!L.length) return "";
  const M = new Map();
  L.forEach(p => M.set(p.date, (p.items || []).length && p.items.every(i => ce(o.ex[i.x])) ? "c" : M.get(p.date) || "s"));
  const A0 = z(L[0].date),
    l = z(L[L.length - 1].date),
    m0 = dt(A0, 27),
    B0 = l > m0 ? l : m0;
  let h = "",
    hc = 0;
  /* a program that goes over to the next month: every month under its own name */
  for (let d = A0, i = 0; d <= B0; i++) {
    const mo = d.getMonth();
    let c = (i ? "" : le.map(x => "<i>" + x + "</i>").join("")) + "<u></u>".repeat((d.getDay() + 6) % 7),
      n = ObMn(d);
    for (; d <= B0 && d.getMonth() === mo; d = dt(d, 1)) {
      const t = M.get(q(d));
      t === "c" && (hc = 1);
      c += '<span class="' + (t === "s" ? "s" : t ? "c" : "") + (d === A0 ? " f" : "") + '">' + d.getDate() + "</span>";
    }
    h += '<span class="obcap">' + y(n) + '</span><div class="obcal">' + c + "</div>";
  }
  return (
    '<div class="obc">' +
    h +
    '<div class="obleg"><span><i class="s"></i>' +
    ObL("силовая", "силове", "strength") +
    "</span>" +
    (hc ? '<span><i class="c"></i>' + ObL("кардио", "кардіо", "cardio") + "</span>" : "") +
    "</div></div>"
  );
}
/* «Январь 2027» */
function ObMn(d) {
  const t = d.toLocaleDateString(ia, { month: "long" });
  return t.charAt(0).toUpperCase() + t.slice(1) + " " + d.getFullYear();
}
/* «Выбрать дату»: today … +60 days; the dots mark the person's days */
function ObDs() {
  const t0 = mt(),
    /* today until 21:00, as in the generator */
    a0 = q(gS0({ st: "" })),
    b0 = ObMx(),
    f = new Date(ObCz.y, ObCz.m, 1),
    n = new Date(ObCz.y, ObCz.m + 1, 0).getDate(),
    nv = (k, l, off) =>
      '<button class="obcn" data-a="obcm" data-x="' +
      k +
      '" aria-label="' +
      l +
      '"' +
      (off ? " disabled" : "") +
      ">" +
      (k < 0 ? "‹" : "›") +
      "</button>";
  let c = le.map(x => "<i>" + x + "</i>").join("") + "<u></u>".repeat((f.getDay() + 6) % 7);
  for (let i = 1; i <= n; i++) {
    const d = q(new Date(ObCz.y, ObCz.m, i));
    c +=
      '<button data-a="obset" data-x="sd:' +
      d +
      '" aria-label="' +
      ObFd(d) +
      '" aria-pressed="' +
      (d === OB.sd) +
      '" class="' +
      (OB.wd.includes((z(d).getDay() + 6) % 7) ? "w" : "") +
      (d === t0 ? " t" : "") +
      '"' +
      (d < a0 || d > b0 ? " disabled" : "") +
      ">" +
      i +
      "</button>";
  }
  const h = ObL("Дата первой тренировки", "Дата першого тренування", "First workout date");
  return (
    '<div class="obp"><div class="obpx" data-a="obback"></div><div class="obpb" role="dialog" aria-modal="true" aria-label="' +
    h +
    '"><i class="obpg"></i><div class="obph"><b>' +
    h +
    '</b><button data-a="obback" aria-label="' +
    a("Закрыть") +
    '">' +
    ObSv("x", 20) +
    '</button></div><div class="obcm">' +
    nv(-1, a("Предыдущий месяц"), q(f) <= a0) +
    "<b>" +
    y(ObMn(f)) +
    "</b>" +
    nv(1, a("Следующий месяц"), q(new Date(ObCz.y, ObCz.m + 1, 1)) > b0) +
    '</div><div class="obcal obcd">' +
    c +
    '</div><small class="obs">' +
    ObL(
      "Точкой отмечены ваши дни. Дату можно выбрать на 60 дней вперёд.",
      "Крапкою позначено ваші дні. Дату можна обрати на 60 днів уперед.",
      "Dots mark your days. You can pick a date up to 60 days ahead.",
    ) +
    "</small></div></div>"
  );
}
/* what the coach says when step s opens */
function ObSay(s) {
  const nm = ObNm();
  switch (s) {
    case "name":
      return [
        ObB1(
          ObL(
            "Привет! Я тренер Million. Несколько коротких вопросов — и рассчитаю норму КБЖУ и составлю программу.",
            "Привіт! Я тренер Million. Кілька коротких запитань — і порахую норму КБЖВ та складу програму.",
            "Hi! I’m your Million coach. A few short questions — and I’ll set your calories and macros and build a program.",
          ),
        ),
        ObB1(ObL("Как вас зовут?", "Як вас звати?", "What’s your name?")),
      ];
    case "body":
      return [
        ObB1(
          ObL("Приятно познакомиться, ", "Приємно познайомитися, ", "Nice to meet you, ") +
            nm +
            ObL(
              "! Начнём с основных данных — по ним считаю ваши рекомендации.",
              "! Почнемо з основних даних — з них рахуємо ваші рекомендації.",
              "! Let’s start with the basics — your recommendations come from them.",
            ),
        ),
      ];
    case "bmr": {
      const e = Sc(ObF(0));
      if (!e) return [];
      return [
        ObB1(
          ObL("Отлично, ", "Чудово, ", "Great, ") +
            nm +
            ObL("! Ваш базовый обмен рассчитан.", "! Ваш базовий обмін пораховано.", "! Your basal metabolic rate is ready."),
        ),
        '<div class="obc obci"><span class="obr">' +
          ObSv("heart", 28) +
          '</span><div><span class="obbig"><b>' +
          et(e.bmr) +
          "</b> " +
          a("ккал") +
          "</span><small>" +
          ObL("в день в состоянии покоя", "на день у стані спокою", "a day at rest") +
          "</small></div></div>",
        ObB1(
          ObL(
            "Это минимум, который тело тратит лёжа: сердце, дыхание, мозг.",
            "Це мінімум, який тіло витрачає лежачи: серце, дихання, мозок.",
            "This is the minimum your body burns lying down: heart, breathing, brain.",
          ),
          ObL("Формула Миффлина–Сан Жеора: ", "Формула Міффліна–Сан Жеора: ", "Mifflin–St Jeor formula: ") +
            at(+ObHg()) +
            " " +
            ObL("см", "см", "cm") +
            ", " +
            (OB.u === "lb" ? ObWT() + " (" + at(+ObKg()) + " " + a("кг") + ")" : ObWT()) +
            ", " +
            ObYr(+ObAge()) +
            ".",
        ),
      ];
    }
    case "act": {
      const x = ObAc()[+OB.st || 0];
      return [
        ObB1(
          ObL(
            "Оценим вашу активность. Это поможет точнее рассчитать потребность в калориях.",
            "Оцінимо вашу активність. Це допоможе точніше порахувати потребу в калоріях.",
            "Let’s rate your activity. It makes the calorie estimate more accurate.",
          ),
        ),
        ObCd("act", x[1], x[3]),
      ];
    }
    case "goal": {
      const n = ObNo(),
        g = OB.goal && ObGl()[OB.goal];
      return [
        ObB1(
          ObL(
            "Какая у вас цель? Под неё подстрою рекомендации.",
            "Яка у вас мета? Під неї підлаштую рекомендації.",
            "What’s your goal? I’ll adjust the recommendations to it.",
          ),
        ),
        n &&
          ObB1(
            n === "age"
              ? ObL(
                  "Похудение не предлагаю: до 18 лет тело ещё растёт. Если хотите снизить вес — обсудите это с врачом.",
                  "Схуднення не пропоную: до 18 років тіло ще росте. Якщо хочете знизити вагу — порадьтеся з лікарем.",
                  "I don’t offer fat loss: under 18 the body is still growing. If you want to lose weight, talk to a doctor.",
                )
              : ObL(
                  "Похудение не предлагаю: ваш вес и так ниже нормы для вашего роста. Если хотите снизить вес — обсудите это с врачом.",
                  "Схуднення не пропоную: ваша вага й так нижча за норму для вашого зросту. Якщо хочете знизити вагу — порадьтеся з лікарем.",
                  "I don’t offer fat loss: your weight is already below normal for your height. If you want to lose weight, talk to a doctor.",
                ),
            n === "bmi" ? ObL("ИМТ ниже 18,5 (ВОЗ).", "ІМТ нижче 18,5 (ВООЗ).", "BMI below 18.5 (WHO).") : "",
          ),
        g && ObCd(OB.goal, g[0], g[1]),
      ];
    }
    case "norm": {
      const e = ObC(0);
      if (!e) return [];
      return [
        ObB1(
          ObL("Ваша норма готова, ", "Ваша норма готова, ", "Your target is ready, ") +
            nm +
            ObL(
              "! Рассчитал её по вашей активности и цели.",
              "! Порахував її з вашої активності та мети.",
              "! It’s based on your activity and goal.",
            ),
        ),
        ObGa(e),
        ObB1(ObTp(e), ObL("Оценка Million.", "Оцінка Million.", "Million estimate.")),
      ];
    }
    case "lvl":
      return [
        ObB1(ObL("Ещё несколько вопросов о тренировках.", "Ще кілька запитань про тренування.", "A few more questions about training.")),
        ObB1(
          ObL(
            "Какой у вас опыт тренировок? Не уверены — выбирайте «Новичок».",
            "Який у вас досвід тренувань? Не впевнені — обирайте «Новачок».",
            "What’s your training experience? Not sure — pick “Beginner”.",
          ),
        ),
      ];
    case "cnt":
      return [
        ObB1(
          ObL(
            "Сколько раз в неделю удобно тренироваться?",
            "Скільки разів на тиждень зручно тренуватися?",
            "How many times a week can you train?",
          ),
        ),
        ObB1(ObAd()),
      ];
    case "days":
      return [
        ObB1(
          (ObDf()
            ? ObL("Предлагаю ", "Пропоную ", "I suggest ") + ObJn(ObP0().map(i => ObWa()[i]))
            : ObL("Вы выбрали ", "Ви обрали ", "You picked ") + ObJn(ObP0().map(i => ObWa()[i]))) +
            ObL(". Неудобно — коснитесь других дней.", ". Незручно — торкніться інших днів.", ". Doesn’t suit you — tap other days."),
        ),
      ];
    case "start":
      return [
        ObB1(
          (ObLt ? ObL("Выбранный день уже прошёл. ", "Обраний день уже минув. ", "The day you picked has passed. ") : "") +
            ObL("Когда начнём?", "Коли почнемо?", "When do we start?"),
        ),
        ObB1(
          ObL(
            "Первая тренировка — в день, который выберете, дальше — по вашим дням: ",
            "Перше тренування — у день, який оберете, далі — за вашими днями: ",
            "The first workout is on the day you pick, then on your days: ",
          ) +
            OB.wd.map(i => le[i]).join(" · ") +
            ".",
        ),
      ];
    case "place":
      return [
        OB.wd.length !== OB.n0 &&
          ObB1(ObL("Хорошо, тогда ", "Добре, тоді ", "OK, then ") + ObWk(OB.wd.length) + ObL(" в неделю.", " на тиждень.", " a week.")),
        ObB1(
          ObL(
            "Где будете тренироваться? Под это подберу упражнения.",
            "Де будете тренуватися? Під це підберу вправи.",
            "Where will you train? I’ll pick exercises for it.",
          ),
        ),
      ];
    case "health":
      return [
        ObB1(
          ObL(
            "Есть ограничения по здоровью? Выберите всё, что подходит, — заменю неподходящие упражнения. Если нет — так и отметьте.",
            "Є обмеження за здоров’ям? Оберіть усе, що підходить, — заміню невідповідні вправи. Якщо немає — так і позначте.",
            "Any health limits? Pick all that apply — I’ll swap exercises that don’t suit you. If there are none, say so.",
          ),
        ),
        ObB1(
          ObL(
            "Есть травма или болезнь — согласуйте программу с врачом.",
            "Є травма або хвороба — погодьте програму з лікарем.",
            "If you have an injury or illness, check the program with your doctor.",
          ),
        ),
      ];
    case "prog":
      return ObPg();
    case "cal": {
      /* the norm counts up to 6 workouts a week (as in «Харчування») */
      const n = Math.min(6, OB.wd.length),
        e = ObC(n),
        k0 = ObC(0);
      if (!e || !k0) return [];
      return [
        ObCa(),
        OB.sk > 0 &&
          ObB1(
            ObL(
              "Дни, где у вас уже был план, не трогал: ",
              "Дні, де у вас уже був план, не чіпав: ",
              "I left the days that already had a plan: ",
            ) +
              OB.sk +
              ".",
          ),
        ObB1(
          ObL("Добавил к норме ", "Додав до норми ", "I added ") +
            ObN(n, ["тренировку", "тренировки", "тренировок"], ["тренування", "тренування", "тренувань"], ["workout", "workouts"]) +
            (Q === "en" ? " to your target" : "") +
            (OB.wd.length > n
              ? ObL(
                  " — больше в неделю расчёт не учитывает",
                  " — більше на тиждень розрахунок не враховує",
                  " — the estimate doesn’t count more a week",
                )
              : "") +
            (e.k === k0.k
              ? ObL(": остаётся ", ": лишається ", ": it stays ") + "<b>" + et(e.k) + " " + a("ккал") + "</b>."
              : ObL(": теперь ", ": тепер ", ": now ") +
                "<b>" +
                et(e.k) +
                " " +
                a("ккал") +
                "</b>" +
                ObL(" вместо ", " замість ", " instead of ") +
                et(k0.k) +
                ".") +
            ObL(" Белки ", " Білки ", " Protein ") +
            e.p +
            ObL(" г, жиры ", " г, жири ", " g, fat ") +
            e.f +
            ObL(" г, углеводы ", " г, вуглеводи ", " g, carbs ") +
            e.c +
            ObL(" г.", " г.", " g."),
        ),
        RmOk() &&
          ObB1(
            ObL(
              "Когда обычно тренируетесь? Напомню за 45 минут.",
              "Коли зазвичай тренуєтесь? Нагадаю за 45 хвилин.",
              "When do you usually train? I’ll remind you 45 minutes before.",
            ),
          ),
      ];
    }
  }
  return [];
}
const ObGo = () => ObL("Составить программу", "Скласти програму", "Build my program"),
  ObAd2 = () => ObL("Добавить в календарь", "Додати в календар", "Add to calendar"),
  ObNx = () => ObL("Далее", "Далі", "Next");
/* the answer shown after step s */
function ObAn(s) {
  switch (s) {
    case "name":
      return y(OB.nm);
    case "body":
      return [OB.sex === "f" ? a("Женщина") : a("Мужчина"), ObYr(+ObAge()), at(+ObHg()) + " " + ObL("см", "см", "cm"), ObWT()].join(" · ");
    case "bmr":
      return ObNx();
    case "act":
      return ObAc()[+OB.st || 0][1];
    case "goal":
      return OB.goal === "loss" ? "" : ObGl()[OB.goal][0];
    case "pace":
      return OB.goal === "loss" ? ObGl().loss[0] + " · " + ObPt()[OB.pace][0].toLowerCase() : "";
    case "norm":
      return ObGo();
    case "lvl":
      return ObLv()[+OB.lvl || 0][0];
    case "cnt":
      return ObTm(OB.n0);
    case "days":
      return OB.wd.map(i => le[i]).join(" · ");
    case "start":
      return OB.sd ? ObFd(OB.sd) : "";
    case "place":
      return ObPp()[+OB.pl || 0][0];
    case "health":
      return OB.hl && OB.hl.length ? y(ObHn().join("; ")) : ObNone();
    case "prog":
      return ObAd2();
  }
  return "";
}
function ObMs() {
  const L = [ObMe(a("Тренироваться самому"))],
    c = ObS.indexOf(OB.s);
  for (let i = 0; i <= c; i++) {
    const s = ObS[i];
    if (s === "pace" && OB.goal !== "loss") continue;
    L.push(...ObSay(s).filter(Boolean));
    if (i < c) {
      const t = ObAn(s);
      t && L.push(ObMe(t));
    }
  }
  return L;
}
/* ---- the bottom part: the question's controls and one main button ---- */
const ObBt = (t, off) =>
    '<button class="btn primary wide obn" data-kbmain="" data-a="obnext"' + (off ? " disabled" : "") + ">" + t + "</button>",
  ObCh = (k, x, t, on) => '<button class="obch" data-a="obset" data-x="' + k + ":" + x + '" aria-pressed="' + !!on + '">' + t + "</button>",
  ObTl = (k, x, t, s, on) =>
    '<button class="obt" data-a="obset" data-x="' +
    k +
    ":" +
    x +
    '" aria-pressed="' +
    !!on +
    '"><b>' +
    t +
    "</b>" +
    (s ? "<small>" + s + "</small>" : "") +
    "</button>",
  ObFl = (id, lb, v, un, m, er) =>
    '<label class="obf' +
    (er ? " bad" : "") +
    '"><span class="flabel">' +
    lb +
    '</span><span class="obfi"><input id="' +
    id +
    '" inputmode="' +
    m +
    '" autocomplete="off" maxlength="' +
    (m === "decimal" ? 5 : 3) +
    '" style="width:' +
    ObFw(v) +
    '" value="' +
    y(v || "") +
    '"><i>' +
    un +
    '</i></span><small class="err" aria-live="polite">' +
    (er || "") +
    "</small></label>",
  ObFw = v => Math.max(1, String(v || "").length) + 0.2 + "ch";
function ObAu() {
  const n = Math.round(+String(OB.age || "").replace(",", ".")) || 0;
  return Q === "en" ? "years" : n ? ObYr(n).replace(/^\d+ /, "") : ObL("лет", "років", "years");
}
function ObDock() {
  const E = OB._e || {};
  switch (OB.s) {
    case "name":
      return (
        '<label class="obf obfn' +
        (E.nm ? " bad" : "") +
        '"><span class="flabel">' +
        ObL("Имя", "Ім’я", "Name") +
        '</span><span class="obfi"><input id="obnm" type="text" maxlength="30" autocomplete="off" enterkeyhint="done" value="' +
        y(OB.nm || "") +
        '"></span><small class="err" aria-live="polite">' +
        (E.nm || "") +
        "</small></label>" +
        (OB.tg
          ? '<span class="obnote">' +
            ObL("Взяли из Telegram — можно изменить.", "Взяли з Telegram — можна змінити.", "Taken from Telegram — you can change it.") +
            "</span>"
          : "") +
        ObBt(ObNx())
      );
    case "body":
      return (
        '<div class="obk"><span class="flabel">' +
        ObL("Пол", "Стать", "Sex") +
        '</span><div class="obg2">' +
        ObCh("sex", "m", a("Мужчина"), OB.sex === "m") +
        ObCh("sex", "f", a("Женщина"), OB.sex === "f") +
        '</div><small class="err" aria-live="polite">' +
        (E.sex || "") +
        '</small></div><div class="obk"><span class="flabel">' +
        ObL("Единицы", "Одиниці", "Units") +
        '</span><div class="obg2">' +
        ObCh("u", "kg", ObL("кг · см", "кг · см", "kg · cm"), OB.u !== "lb") +
        ObCh("u", "lb", ObL("фунты", "фунти", "pounds"), OB.u === "lb") +
        "</div></div>" +
        '<div class="obg3">' +
        ObFl("obage", ObL("Возраст", "Вік", "Age"), OB.age, ObAu(), "numeric", E.age) +
        ObFl("obh", ObL("Рост", "Зріст", "Height"), OB.h, ObL("см", "см", "cm"), "numeric", E.h) +
        ObFl("obw", ObL("Вес", "Вага", "Weight"), OB.wt, ObU(), "decimal", E.w) +
        "</div>" +
        (OB.u === "lb"
          ? '<span class="obnote">' +
            ObL(
              "Дальше Million показывает вес в килограммах, фунты — рядом.",
              "Далі Million показує вагу в кілограмах, фунти — поруч.",
              "Further on Million shows weight in kilograms, with pounds next to it.",
            ) +
            "</span>"
          : "") +
        ObBt(ObNx())
      );
    case "act": {
      const L = ObAc(),
        s = +OB.st || 0;
      return (
        '<div class="obsl" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="3" aria-valuenow="' +
        s +
        '" aria-valuetext="' +
        y(L[s][0] + ", " + L[s][2]) +
        '" aria-label="' +
        ObL("Активность", "Активність", "Activity") +
        '" data-s="' +
        s +
        '"><div class="obsh"><b>' +
        L[s][0] +
        "</b><span>" +
        L[s][2] +
        '</span></div><div class="obst"><i class="obsf"></i>' +
        L.map((x, i) => '<i class="obsd" style="left:' + (i * 100) / 3 + '%"></i>').join("") +
        '<i class="obsk"></i></div><div class="obsn">' +
        L.map(x => "<span>" + x[0] + "</span>").join("") +
        "</div></div>" +
        ObBt(ObNx())
      );
    }
    case "goal":
    case "pace": {
      const g = ObGl(),
        K = ["loss", "keep", "mass"].filter(x => x !== "loss" || !ObNo());
      return (
        '<div class="obg' +
        K.length +
        ' obgo">' +
        K.map(x => ObCh("goal", x, g[x][0], OB.goal === x)).join("") +
        "</div>" +
        ObBt(ObNx(), !OB.goal)
      );
    }
    case "norm":
      return ObBt(ObGo());
    case "lvl":
      return (
        ObLv()
          .map((x, i) => ObTl("lvl", i, x[0], x[1], +OB.lvl === i))
          .join("") + ObBt(ObNx())
      );
    case "cnt": {
      const n = OB.wd.length;
      return (
        '<div class="obg2 obgt">' +
        ObCn()
          .map(x => ObTl("n", x[0], ObTm(x[0]), x[1], n === x[0]))
          .join("") +
        "</div>" +
        /* 1, 6 or 7 days marked by hand have no tile of their own */
        (n && (n < 2 || n > 5)
          ? '<span class="obnote">' +
            ObL("Сейчас отмечено: ", "Зараз позначено: ", "Marked now: ") +
            ObTm(n) +
            ObL(" в неделю", " на тиждень", " a week") +
            " (" +
            OB.wd.map(i => le[i]).join(" · ") +
            ObL("). Можно оставить или выбрать другое.", "). Можна залишити або обрати інше.", "). Keep it or pick another.") +
            "</span>"
          : "") +
        ObBt(ObNx())
      );
    }
    case "days":
      return (
        '<div class="obwd">' +
        le
          .map(
            (d, i) =>
              '<button data-a="obset" data-x="wd:' +
              i +
              '" aria-label="' +
              Ee[i] +
              '" aria-pressed="' +
              OB.wd.includes(i) +
              '">' +
              d +
              "</button>",
          )
          .join("") +
        "</div>" +
        ObBt(ObL("Да, эти дни", "Так, ці дні", "Yes, these days"), !OB.wd.length)
      );
    case "start": {
      /* two answers (owner 02.01): the nearest day with its date, or the calendar */
      const nr = ObNr(),
        own = OB.sd !== nr;
      return (
        ObTl(
          "sd",
          nr,
          ObFd(nr),
          ObL("ближайший ваш день · советую", "найближчий ваш день · радимо", "your nearest day · recommended"),
          !own,
        ) +
        '<button class="obt" data-a="obcm" data-x="0" aria-haspopup="dialog" aria-pressed="' +
        own +
        '"><b>' +
        ObL("Выбрать дату", "Обрати дату", "Pick a date") +
        "</b><small>" +
        (own ? (Q === "en" ? ObFd(OB.sd) : ObFd(OB.sd).toLowerCase()) : ObL("в календаре", "у календарі", "in the calendar")) +
        "</small></button>" +
        ObBt(ObNx())
      );
    }
    case "place":
      return (
        ObPp()
          .map((x, i) => ObTl("pl", i, x[0], x[1], OB.pl === i))
          .join("") + ObBt(ObNx(), OB.pl == null)
      );
    case "health":
      return (
        '<div class="obw">' +
        Xu.map(x => ObCh("hl", x[0], a(x[1]), (OB.hl || []).includes(x[0]))).join("") +
        ObCh("hl", "none", ObNone(), OB.hl && !OB.hl.length) +
        "</div>" +
        ObBt(ObGo(), !OB.hl)
      );
    case "prog":
      return ObBt(ObAd2());
    case "cal": {
      if (!RmOk()) return ObBt(a("Готово"));
      const cu = OB.rm && OB.rm !== "off" && !RMT.some(x => x[0] === OB.rm);
      return (
        (RmNo()
          ? '<span class="obnote">' +
            (K.remOff
              ? a("Напоминания выключены в боте — включить можно кнопкой «🔔 Напоминать снова» под любым напоминанием.")
              : a("Бот не может вам написать. Откройте бота и нажмите «Старт» или отправьте /start.") +
                ' <button class="link" data-a="rmbot">@' +
                Yn +
                "</button>") +
            "</span>"
          : "") +
        '<div class="obw">' +
        RMT.map(([t, l]) => ObCh("rm", t, a(l) + " " + t, OB.rm === t)).join("") +
        '<label class="obch' +
        (cu ? " on" : "") +
        '">' +
        a("Своё время") +
        '<input type="time" id="obtm" value="' +
        (cu ? OB.rm : "") +
        '"></label>' +
        ObCh("rm", "off", a("Не напоминать"), OB.rm === "off") +
        "</div>" +
        ObBt(a("Готово"), !OB.rm)
      );
    }
  }
  return ObBt(ObNx());
}
function ObPs() {
  const T = ObPt(),
    L = ObPc();
  return (
    '<div class="obp"><div class="obpx" data-a="obback"></div><div class="obpb" role="dialog" aria-modal="true" aria-label="' +
    ObL("Темп похудения", "Темп схуднення", "Fat-loss pace") +
    '"><i class="obpg"></i><div class="obph"><b>' +
    ObL("Выберите темп похудения", "Оберіть темп схуднення", "Choose your pace") +
    '</b><button data-a="obback" aria-label="' +
    a("Закрыть") +
    '">' +
    ObSv("x", 20) +
    "</button></div><p>" +
    ObL("От него зависит норма калорий на день.", "Від нього залежить норма калорій на день.", "Your daily calories depend on it.") +
    '</p><div role="radiogroup">' +
    L.map(
      p =>
        '<button class="obpo" role="radio" data-a="obset" data-x="pace:' +
        p +
        '" aria-checked="' +
        (+OB.pace === p) +
        '"><span><b>' +
        T[p][0] +
        " · " +
        ObL("дефицит", "дефіцит", "deficit") +
        " ≈ " +
        p +
        " %</b><small>" +
        T[p][1] +
        " " +
        et(ObC(0, p).k) +
        ObL(" ккал в день.", " ккал на день.", " kcal a day.") +
        "</small></span><i></i></button>",
    ).join("") +
    '</div><small class="obs">' +
    ObL(
      "Не быстрее 1 % веса в неделю — так мышцы сохраняются (Helms 2014).",
      "Не швидше 1 % ваги на тиждень — так м’язи зберігаються (Helms 2014).",
      "No faster than 1 % of body weight a week — that keeps muscle (Helms 2014).",
    ) +
    (L.includes(20)
      ? ""
      : " " +
        ObL(
          "20 % не предлагаю: норма была бы ниже базового обмена.",
          "20 % не пропоную: норма була б нижча за базовий обмін.",
          "I don’t offer 20 %: the target would be below your basal rate.",
        )) +
    "</small>" +
    ObBt(a("Сохранить")) +
    "</div></div>"
  );
}
function ObHd() {
  const s = OB.s,
    p = s in ObG2,
    n = p ? ObG2[s] : ObG1[s],
    W0 = p
      ? [
          ObL("уровень", "рівень", "level"),
          ObL("дни", "дні", "days"),
          ObL("место", "місце", "place"),
          ObL("здоровье", "здоров’я", "health"),
        ]
      : [
          ObL("о вас", "про вас", "about you"),
          ObL("тело", "тіло", "body"),
          ObL("активность", "активність", "activity"),
          ObL("цель", "мета", "goal"),
        ],
    I0 = p ? ["lvl", "cal", "gym", "heart"] : ["user", "body", "act", "goal"];
  return (
    '<div class="obh1"><button class="obbk" data-a="obback" aria-label="' +
    a("Назад") +
    '">' +
    ObSv("back", 18) +
    '</button><span class="oblg" aria-hidden="true">' +
    Rt.logo +
    "</span><div><b>" +
    ObL("Тренер Million", "Тренер Million", "Million Coach") +
    "</b><small>" +
    (n > 3
      ? ObL("программа готова", "програма готова", "program ready")
      : (p ? ObL("программа · ", "програма · ", "program · ") : "") +
        ObL("шаг ", "крок ", "step ") +
        (n + 1) +
        ObL(" из 4", " з 4", " of 4") +
        " · " +
        W0[n]) +
    '</small></div></div><div class="obpr" aria-hidden="true">' +
    I0.map(
      (k, i) =>
        (i ? '<u class="' + (i <= n ? "on" : "") + '"></u>' : "") +
        '<i class="' +
        (i < n ? "ok" : i === n ? "cur" : "") +
        '">' +
        ObSv(i < n ? "ok" : k, i === n ? 18 : 14) +
        "</i>",
    ).join("") +
    "</div>"
  );
}
/* ---- render ---- */
const ObOn = () => Jt === "onb" && !w("#sheet").hidden && !!w("#ob");
/* to the newest message; a long answer without a question under it (the norm, the program) is shown from its first line */
function ObBot(sm) {
  const m = w("#obm");
  if (!m) return;
  ObB = 1;
  let y0 = m.scrollHeight - m.clientHeight;
  if (OB.s === "norm" || OB.s === "prog") {
    const L = m.querySelectorAll(".obme");
    L.length && (y0 = Math.min(y0, L[L.length - 1].offsetTop - 12));
  }
  sm && !yo ? m.scrollTo({ top: y0, behavior: "smooth" }) : (m.scrollTop = y0);
}
/* md: 1 = forward (new messages come in, smooth scroll), −1 = back, 0 = the same step. Messages that did not change stay in the page as they are: nothing blinks */
function ObR(md) {
  const M = ObMs();
  if (!ObOn()) {
    ObM0 = [];
    H(
      '<div class="ob" id="ob"><div class="obh"></div><div class="obm" id="obm"><div class="obl"></div></div><div class="obd" id="obd"></div><div id="obpw"></div></div>',
      "onb",
    );
    const m = w("#obm");
    m.addEventListener("scroll", () => Date.now() - ObT > 700 && (ObB = m.scrollHeight - m.scrollTop - m.clientHeight < 40 ? 1 : 0), {
      passive: !0,
    });
    ObRo && ObRo.disconnect();
    /* the keyboard or a higher bottom part: the last message stays in sight */
    window.ResizeObserver && (ObRo = new ResizeObserver(() => ObB && ObBot(Date.now() - ObT < 600 && md > 0))).observe(m);
  }
  const l = w("#ob .obl");
  M.forEach((h, i) => {
    if (ObM0[i] === h && l.children[i]) return;
    const d = document.createElement("div");
    d.innerHTML = h;
    const e = d.firstElementChild;
    md > 0 && i >= ObM0.length && e.classList.add("obin");
    l.children[i] ? l.children[i].replaceWith(e) : l.appendChild(e);
  });
  for (; l.children.length > M.length;) l.lastElementChild.remove();
  ObM0 = M;
  w("#ob .obh").innerHTML = ObHd();
  const a0 = document.activeElement,
    fx = a0 && a0.closest && a0.closest("#ob") && a0.dataset.x,
    sl = a0 && a0.classList && a0.classList.contains("obsl");
  w("#obd").innerHTML = ObDock();
  w("#obpw").innerHTML = OB.s === "pace" ? ObPs() : ObCz ? ObDs() : "";
  /* the focus of a keyboard user stays on the same control */
  if (fx) {
    const b = [...document.querySelectorAll("#ob [data-x]")].find(x => x.dataset.x === fx);
    b && b.focus({ preventScroll: !0 });
  } else if (sl) {
    const b = w("#ob .obsl");
    b && b.focus({ preventScroll: !0 });
  }
  md || ObB ? requestAnimationFrame(() => ObBot(md > 0)) : 0;
}
function ObTo(s, md) {
  gi && gi.hide();
  delete OB._e;
  ObCz = null;
  /* the day of the start has passed (a break, midnight): the question is asked again */
  s === "prog" && ObLa() && ((ObLt = 1), (s = "start"));
  s !== "start" && (ObLt = 0);
  /* a date the person picked stays while it is not in the past, the proposed one follows the days */
  s === "start" && !(OB.so && !ObLa()) && ((OB.sd = ObNr()), (OB.so = 0));
  OB.s = s;
  s === "pace" && ObPn();
  s === "days" && (OB.p0 = OB.wd.length ? OB.wd.slice() : (wc[OB.n0] || wc[3]).slice());
  /* all days taken off and the step left: the days the coach had named come back */
  s !== "days" && !OB.wd.length && (OB.wd = ObP0().slice());
  s === "norm" || s === "cal" ? (md > 0 || !OB.nt ? ObNorm(1) : ObSy()) : 0;
  s === "cal" && !OB.rm && RM.t && (OB.rm = RM.off ? "off" : RM.t);
  ObSave();
  ObT = Date.now();
  ObR(md);
}
/* the saved step is opened only when everything before it is answered */
function ObOk(s) {
  switch (s) {
    case "name":
      return !!Y(OB.nm, 30);
    case "body":
      return ObBd();
    case "goal":
      return !!OB.goal && !(OB.goal === "loss" && ObNo());
    case "pace":
      return OB.goal !== "loss" || ObPc().includes(+OB.pace);
    case "cnt":
    case "days":
      return Array.isArray(OB.wd) && OB.wd.length > 0;
    case "start":
      return ObPl() || !ObLa();
    case "place":
      return OB.pl != null;
    case "health":
      return Array.isArray(OB.hl);
    case "prog":
      return ObPl();
  }
  return !0;
}
function ObOpen() {
  if (!de("lite")) return $t("lite", a("Свои планы тренировок доступны в тарифе «Лайт» или «Коуч»."), () => {});
  OB = ObUn();
  OB || ObNew();
  Array.isArray(OB.wd) || (OB.wd = wc[3].slice());
  OB.n0 = OB.n0 || OB.wd.length || 3;
  OB.st == null && (OB.st = 1);
  /* saved «loss» that is not available for these numbers: the goal is asked again */
  OB.goal === "loss" && ObBd() && ObNo() && (delete OB.goal, delete OB.pace);
  /* the program is already in the calendar: its first day is the answer */
  !OB.sd &&
    ObPl() &&
    ((OB.sd = o.plans
      .filter(p => p.gen === OB.gid && !p.who)
      .map(p => p.date)
      .sort()[0]),
    (OB.so = 1));
  const c = ObS.indexOf(OB.s);
  let s = "name";
  for (let i = 0; i <= Math.max(0, c); i++) {
    s = ObS[i];
    if (i < c && !ObOk(s)) break;
  }
  s === "pace" && OB.goal !== "loss" && (s = "norm");
  /* stopped at the start date: it has passed, not just a chat saved before this question (02.01) */
  s === "start" && OB.sd && ObLa() && (ObLt = 1);
  rn.length = 0;
  ObB = 1;
  ObTo(s, 0);
  rn.length = 0;
  fe = null;
  ObBot();
}
/* «‹» and «Back» of Telegram: exactly one step; from the first one — to «С чего начнём» */
function ObBk() {
  if (ObCz) {
    ObCz = null;
    k("light");
    return ObR(0);
  }
  let i = ObS.indexOf(OB.s) - 1;
  ObS[i] === "pace" && OB.goal !== "loss" && i--;
  k("light");
  if (i < 0) {
    ObSave();
    gi && gi.hide();
    H(tg(), "welcome");
    rn.length = 0;
    return;
  }
  ObTo(ObS[i], -1);
}
function ObEr() {
  const E = {},
    r = (k, v, lo, hi, un) => {
      if (v) return;
      const f = String(OB[k === "w" ? "wt" : k] ?? "").trim();
      E[k] = f ? lo + "–" + hi + (un ? " " + un : "") : ObL("впишите", "впишіть", "fill in");
    };
  PrV("sex", OB.sex) ||
    (E.sex = ObL(
      "Выберите пол — от него зависит расчёт.",
      "Оберіть стать — від неї залежить розрахунок.",
      "Choose your sex — the estimate depends on it.",
    ));
  r("age", ObAge(), 16, 99, "");
  r("h", ObHg(), 100, 250, ObL("см", "см", "cm"));
  OB.u === "lb" ? r("w", ObKg(), 67, 661, "lb") : r("w", ObKg(), 30, 300, a("кг"));
  return Object.keys(E).length ? E : null;
}
/* the plans: once; the same answers again → nothing is added, other answers → the future workouts of the previous version are replaced (as in the generator) */
function ObAddP() {
  const g = ObSg();
  if (ObPl() && OB.gsg === g) return;
  const r = GmPut(Cc(ObGen()), null);
  OB.gid = r.s;
  OB.tr = OB.wd.length;
  OB.gsg = g;
  OB.sk = r.l;
  He();
  o.plans.sort((c, p) => (c.date < p.date ? -1 : 1));
  jt();
}
function ObEnd() {
  const t = OB.rm;
  OB = { v: 1, dn: 1 };
  ObSave();
  ObDc = null;
  o.tab = "train";
  W();
  rn.length = 0;
  fe = null;
  Bs();
  A();
  window.scrollTo(0, 0);
  k("ok");
  if (!RmOk() || !t) return;
  if (t === "off") {
    RM.off = 1;
    RmSv();
    RemS(1);
  } else (RM.t !== t || RM.off) && G.rmt(t);
}
const ObA = {
  onbme() {
    o.home = "me";
    try {
      localStorage.setItem("tb_home", "me");
    } catch {}
    A();
    window.scrollTo(0, 0);
    ObOpen();
  },
  obback() {
    OB && ObOn() && ObBk();
  },
  obnext() {
    /* a second tap of a quick double tap must not answer the next question */
    if (!OB || !ObOn() || Date.now() - ObT < 350) return;
    const s = OB.s;
    if (s === "name") {
      OB.nm = Y(OB.nm, 30);
      if (!OB.nm) {
        OB._e = { nm: ObL("Напишите, как к вам обращаться.", "Напишіть, як до вас звертатися.", "Tell me what to call you.") };
        k("warn");
        return ObR(0);
      }
      PrNm(OB.nm);
    }
    if (s === "body") {
      OB._e = ObEr();
      if (OB._e) {
        k("warn");
        return ObR(0);
      }
      PrS({ sex: OB.sex, age: ObAge(), h: ObHg(), w: ObKg() }, "ob");
      OB.goal === "loss" && ObNo() && (delete OB.goal, delete OB.pace);
      ObSy();
    }
    /* midnight between the answer and the button */
    if ((s === "start" || s === "prog") && ObLa()) {
      ObLt = 1;
      return ObTo("start", s === "start" ? 0 : -1);
    }
    if (!ObOk(s) && s !== "prog" && s !== "cal") return;
    if (s === "cal") return ObEnd();
    k("light");
    s === "cnt" && (OB.n0 = OB.wd.length);
    s === "prog" && (ObAddP(), k("ok"));
    let i = ObS.indexOf(s) + 1;
    ObS[i] === "pace" && OB.goal !== "loss" && i++;
    ObTo(ObS[i], 1);
  },
  /* 0 = open the calendar, ±1 = month */
  obcm(x) {
    if (!OB || !ObOn() || OB.s !== "start") return;
    if (+x && ObCz) {
      const d = new Date(ObCz.y, ObCz.m + +x, 1);
      ObCz = { y: d.getFullYear(), m: d.getMonth() };
    } else {
      const d = z(ObLa() ? mt() : OB.sd);
      ObCz = { y: d.getFullYear(), m: d.getMonth() };
    }
    k("light");
    ObR(0);
  },
  obset(x) {
    if (!OB || !ObOn()) return;
    const i = String(x).indexOf(":"),
      f = x.slice(0, i),
      v = x.slice(i + 1);
    if (f === "u") {
      if (v === OB.u) return;
      const kg = ObKg();
      OB.u = v;
      kg && (OB.wt = String(Math.round((v === "lb" ? kg * Gt : +kg) * 10) / 10));
    } else if (f === "n") (+v !== OB.wd.length && (OB.wd = wc[+v].slice()), (OB.n0 = +v));
    else if (f === "wd") OB.wd = (OB.wd.includes(+v) ? OB.wd.filter(d => d !== +v) : [...OB.wd, +v]).sort((p, c) => p - c);
    else if (f === "sd") {
      /* the page may be older than the day it shows */
      if (v < mt()) return ((ObLt = 1), ObTo("start", 0));
      OB.sd = v;
      OB.so = v === ObNr() ? 0 : 1;
      ObCz = null;
    } else if (f === "hl") {
      const L = OB.hl || [];
      OB.hl = v === "none" ? (OB.hl && !L.length ? null : []) : L.includes(v) ? L.filter(h => h !== v) : [...L, v];
      v !== "none" && !OB.hl.length && (OB.hl = null);
    } else OB[f] = /^(st|lvl|pl|pace)$/.test(f) ? +v : v;
    OB._e && f === "sex" && delete OB._e.sex;
    /^(sex|u|goal|pace)$/.test(f) && ObSy();
    ObSave();
    k("light");
    f === "goal" && (ObB = 1);
    ObR(0);
  },
};
/* typing: the answer is kept at once, the field keeps its focus and only its own error and width change */
document.addEventListener("input", t => {
  const e = t.target,
    f = { obnm: "nm", obage: "age", obh: "h", obw: "wt" }[e && e.id];
  if (!f || !OB) return;
  OB[f] = e.value.slice(0, 30);
  f === "nm" ? (OB.tg = 0) : (e.style.width = ObFw(e.value));
  const b = e.closest(".obf"),
    r = b && b.querySelector(".err"),
    u = b && b.querySelector(".obfi>i"),
    n = w("#ob .obnote");
  OB._e && delete OB._e[f === "wt" ? "w" : f];
  b && b.classList.remove("bad");
  r && (r.textContent = "");
  f === "age" && u && (u.textContent = ObAu());
  f === "nm" && n && n.remove();
  f !== "nm" && ObSy();
  ObSave();
});
/* a tap that opens the field puts the caret after the number (the field is as narrow as its 2–3 digits), so ⌫ works; the next taps move it as usual */
document.addEventListener("focusin", t => {
  const e = t.target;
  if (!/^ob(age|h|w)$/.test((e && e.id) || "")) return;
  /* the browser sets its own caret after focusin */
  for (const ms of [0, 60, 200])
    setTimeout(() => document.activeElement === e && e.dataset.mkpAll && e.setSelectionRange(e.value.length, e.value.length), ms);
});
document.addEventListener("change", t => {
  const e = t.target;
  if (!e || e.id !== "obtm" || !OB || !/^\d\d:\d\d$/.test(e.value)) return;
  OB.rm = e.value;
  ObSave();
  ObR(0);
});
/* the activity slider: tap, drag and arrow keys */
function ObSl(n) {
  n = Math.max(0, Math.min(3, n));
  if (!OB || n === +OB.st) return;
  OB.st = n;
  ObSy();
  ObSave();
  k("light");
  const L = ObAc()[n],
    e = w("#ob .obsl");
  if (!e) return;
  e.dataset.s = n;
  e.setAttribute("aria-valuenow", n);
  e.setAttribute("aria-valuetext", L[0] + ", " + L[2]);
  e.querySelector(".obsh b").textContent = L[0];
  e.querySelector(".obsh span").textContent = L[2];
  const c = w("#ob .obl").lastElementChild;
  c.querySelector("b").textContent = L[1];
  c.querySelector("small").innerHTML = ObNb(L[3]);
  ObM0 = ObMs();
}
{
  let dn = null;
  const mv = t => {
    const r = dn.querySelector(".obst").getBoundingClientRect();
    ObSl(Math.round(((t.clientX - r.left) / r.width) * 3));
  };
  document.addEventListener("pointerdown", t => {
    dn = t.target.closest ? t.target.closest("#ob .obsl") : null;
    if (!dn) return;
    try {
      dn.setPointerCapture(t.pointerId);
    } catch {}
    mv(t);
  });
  document.addEventListener("pointermove", t => dn && mv(t));
  for (const x of ["pointerup", "pointercancel"]) document.addEventListener(x, () => (dn = null));
  document.addEventListener("keydown", t => {
    if (!t.target.classList || !t.target.classList.contains("obsl")) return;
    const s = +OB.st,
      n = { ArrowRight: s + 1, ArrowUp: s + 1, ArrowLeft: s - 1, ArrowDown: s - 1, Home: 0, End: 3 }[t.key];
    n != null && (t.preventDefault(), ObSl(n));
  });
}
