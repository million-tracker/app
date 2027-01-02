/* «Обновим цель под новый вес» (owner 02.01.2027): the weight at which the own daily target was counted is kept with the target; 2 kg away from it the home screen and «Питание» offer the new number.
   Nothing changes without a tap; the menu and the days that passed are never touched. Rules: docs/zones/nutrition.md «New weight → new target».
   o.mp.me.cw (CloudStorage mpm_me, so every device of the person has it) = {w: kg, t: [k, p, f, c] the target it belongs to, i: what the norm was counted from, at,
   s: kg when «Оставить» was tapped, gx: 1 = counted with marks that stay on that phone} or {m: 1} = the target is the person's own number. No cw = a target saved before 02.01.2027 */
const CwN = v => {
    const x = PrV("w", v);
    return x == null ? null : +x;
  },
  CwI = ["sex", "age", "h", "act", "steps", "int", "tr", "ch", "goal"],
  /* digestion marks change the fats; they are not written to the cloud */
  CwG = t => ((t.gi || []).includes("panc") ? 1 : 0),
  CwF = k => et(k);
/* T = the target counted from F (the fields of the calculator) */
function CwMk(F, T) {
  const w0 = CwN(F.w),
    n = (v, x, y) => +v >= x && +v <= y;
  if (w0 == null || !ks(F.steps) || !PrV("h", F.h) || !PrV("age", F.age)) return { m: 1 };
  const i = {};
  for (const k of CwI) F[k] != null && F[k] !== "" && (i[k] = F[k]);
  i.int = n(F.int, 0, 2) && F.int !== "" ? +F.int : hl();
  PcL.includes(+F.pace) && (i.pace = +F.pace);
  return { w: w0, t: T, at: Date.now(), i, ...(CwG(F) ? { gx: 1 } : {}) };
}
/* the own target m.t was just saved from the sheet: counted by «Рассчитать» a moment ago, the same as before, or typed by hand */
function CwSv(m) {
  if (!m || m.who != null) return;
  const T = ObTq(m),
    c = o._calc,
    v = o._cf && o._cf.v.map(x => +x || 0);
  if (!T) return void delete m.cw;
  if (c && c._who == null && c.res && !CalO(c) && String(v) === String(T)) m.cw = CwMk(c, T);
  else if (!(m.cw && String(m.cw.t) === String(T)) && !(!m.cw && o._cwT === String(T))) m.cw = { m: 1 };
}
/* the calculator's fields of this phone, whatever sheet or client is open */
function CwOwn() {
  const c = o._calc,
    s = o.msel;
  try {
    o._calc = null;
    o.msel = "me";
    return Object.assign({}, Kn());
  } finally {
    o._calc = c;
    o.msel = s;
  }
}
/* a target saved before 02.01.2027: today's weight is remembered with it, silently. Was it counted or typed by hand? Counted = all four numbers are what the calculator
   gives for this goal and one and the same weight. Without the data on this phone only the weight is kept, another phone may add the rest */
function CwOld(m) {
  const T = ObTq(m),
    w = CwN(o.bw),
    c = m.cw;
  if (!T || m.from || o.demo || (c ? c.m || c.i || String(c.t) !== String(T) : 0) || (w == null && !c)) return;
  const F = CwOwn(),
    ok = ks(F.steps) && PrV("h", F.h) && PrV("age", F.age);
  if (!ok) return void (c || ((m.cw = { w, t: T, at: Date.now() }), eo(m)));
  let hit = 0;
  for (let j = 300; !hit && j <= 3000; j++)
    for (let pf = 0; pf < 3 && !hit; pf++) {
      const z = Mz({ ...F, w: j / 10 }, T[0], pf);
      if (z && z.k === T[0] && z.p === T[1] && z.f === T[2] && z.c === T[3]) {
        /* «Разложить калории на БЖУ» gives the same split for typed calories: the calories themselves must be the calculator's at this weight too */
        const e = Ih({ ...F, w: j / 10, _who: null });
        hit = !!e && String([e.k, e.p, e.f, e.c]) === String(T);
      }
    }
  m.cw = hit ? { ...CwMk({ ...F, w: c ? c.w : w }, T), ...(c && c.s ? { s: c.s } : {}) } : { m: 1 };
  eo(m);
}
/* what to offer: {w0, w, k0, T, F, g: "" | "bmi" | "age" = maintenance instead of the deficit, no: the same for every goal (never a praise)} or null */
function CwC() {
  const m = o.mp && o.mp.me;
  if (!m || o.act || o.demo || o._cwx || m.from || !No(m)) return null;
  CwOld(m);
  const c = m.cw,
    T0 = ObTq(m),
    w1 = CwN(o.bw);
  if (!T0 || !c || c.m || !c.i || w1 == null || String(c.t) !== String(T0)) return null;
  const far = x => Math.abs(w1 - x) >= 1.95;
  if (!far(c.w) || (c.s && !far(c.s))) return null;
  const P = PrG(),
    F = { ...c.i, w: w1, gi: [], _who: null };
  /* age, height or sex corrected in the profile after the target was saved */
  if (P.t > c.at) for (const k of ["sex", "age", "h"]) P[k] && (F[k] = P[k]);
  try {
    const f = JSON.parse(localStorage.getItem("tb_food") || "{}");
    Array.isArray(f.gi) && (F.gi = f.gi);
  } catch {}
  if (c.gx && !CwG(F)) return null;
  let e = Ih(F);
  if (!e) return null;
  const no = PcNo(e.E.a, e.E.h, e.E.w),
    g = F.goal === "loss" || F.goal === "dry" ? no : "";
  g && ((F.goal = "keep"), (e = Ih(F)));
  return e.k === T0[0] ? null : { w0: c.w, w: w1, k0: T0[0], T: [e.k, e.p, e.f, e.c], F, g, no };
}
function CwB() {
  let c = null;
  try {
    c = CwC();
  } catch (e) {
    ErB(e);
  }
  if (!c) return "";
  const kg = x => at(Math.round(x * 10) / 10),
    q = LT(["«Поддержание»", "«Підтримку»", "“Maintain”"]),
    /* lighter is good news only when the goal is not to gain and the weight is healthy */
    ttl =
      c.w < c.w0 && !c.no && c.F.goal !== "mass"
        ? LT(["Вы уже на {d} кг легче", "Ви вже на {d} кг легші", "You’re already {d} kg lighter"]).replace("{d}", kg(c.w0 - c.w))
        : LT(["Вес: ", "Вага: ", "Weight: "]) + kg(c.w0) + " → " + kg(c.w) + " " + LT(["кг", "кг", "kg"]),
    sw = LT([" Перейдём на ", " Перейдемо на ", " Let’s switch to "]) + q + ": ",
    txt =
      c.g === "age"
        ? LT([
            "До 18 лет тело ещё растёт, дефицит не нужен.",
            "До 18 років тіло ще росте, дефіцит не потрібен.",
            "Under 18 the body is still growing, no deficit needed.",
          ]) + sw
        : c.g
          ? LT([
              "Для вашего роста этого мало, дефицит не нужен.",
              "Для вашого зросту цього замало, дефіцит не потрібен.",
              "That’s low for your height, no deficit needed.",
            ]) + sw
          : LT(["Обновим цель под новый вес: ", "Оновимо ціль під нову вагу: ", "Let’s update your target for the new weight: "]);
  return (
    '<section class="kbnote cwc" aria-label="' +
    y(ttl) +
    '"><b class="cwt">' +
    ttl +
    "</b><p>" +
    txt +
    "<nobr><b>" +
    CwF(c.k0) +
    " → " +
    CwF(c.T[0]) +
    LT([" ккал", " ккал", " kcal"]) +
    "</b>" +
    LT([" в день", " на день", " a day"]) +
    '</nobr></p><div class="cwb"><button class="btn primary" data-a="cwup">' +
    (c.g ? LT(["Перейти", "Перейти", "Switch"]) : LT(["Обновить", "Оновити", "Update"])) +
    '</button><button class="btn" data-a="cwno">' +
    LT(["Оставить", "Залишити", "Keep"]) +
    "</button></div></section>"
  );
}
const CwA = {
  cwup() {
    const m = o.mp && o.mp.me,
      c = CwC();
    if (!c) return A();
    m.t = { k: c.T[0], p: c.T[1], f: c.T[2], c: c.T[3] };
    m.cw = CwMk(c.F, c.T);
    /* the calculator opens with the same data */
    PrS({ w: c.w }, "bw");
    c.g &&
      ObFj(j => {
        (j.goal === "loss" || j.goal === "dry") && (j.goal = "keep");
      });
    o._calc && o._calc._who == null && (o._calc = null);
    eo(m);
    k("ok");
    A();
    tt(
      LT(["Цель обновлена: ", "Ціль оновлено: ", "Target updated: "]) + CwF(c.T[0]) + LT([" ккал в день", " ккал на день", " kcal a day"]),
    );
  },
  cwno() {
    const m = o.mp && o.mp.me,
      c = CwC();
    c && ((m.cw.s = c.w), eo(m));
    k("light");
    A();
  },
};
/* another device of the person: its newer weight and target are taken when Million is shown again and once a minute. A different menu there (a coach's one) → no offer here till the next start */
async function CwRd() {
  const m = o.mp && o.mp.me;
  if (!se || o.demo || CwRd._b || Date.now() - (CwRd._t || 0) < 3e3) return;
  CwRd._b = 1;
  try {
    const was = JSON.stringify([o.bw, m && m.t, m && m.cw, m && m.from, m && m.mid]),
      r = await nt.get(["cfg", "mpm_me"]),
      g = zt(r.cfg, null),
      n = zt(r.mpm_me, null);
    /* changed here while the cloud was answering */
    if (m !== (o.mp && o.mp.me) || was !== JSON.stringify([o.bw, m && m.t, m && m.cw, m && m.from, m && m.mid])) return;
    let c = 0;
    const w1 = g && CwN(g.bw);
    w1 != null && Math.abs(w1 - (+o.bw || 0)) > 0.01 && ((o.bw = +g.bw), CwPx(), PrS({ w: o.bw }, "bw"), (c = 1));
    if (m && DvO(n) && Jt !== "tgt") {
      const x = (n.from || "") !== (m.from || "") || (n.mid || "") !== (m.mid || "");
      if (x !== !!o._cwx) ((o._cwx = x), (c = 1));
      if (!x && JSON.stringify([n.t, n.cw]) !== JSON.stringify([m.t, m.cw])) {
        m.t = n.t;
        n.cw ? (m.cw = n.cw) : delete m.cw;
        DvCw(m);
        c = 1;
      }
    }
    c && SyA();
  } finally {
    CwRd._b = 0;
    CwRd._t = Date.now();
  }
}
/* a weight measurement that is deleted gives back the weight it had replaced: tb_bwp = {d: date, v, p: before}, kept only while this measurement is the last weight written
   (CwPx: a weight written anywhere else ends it). No such record, a newer measurement, another number now → the weight stays */
function CwPx() {
  try {
    localStorage.removeItem("tb_bwp");
  } catch {}
}
function CwPv(d, v, p) {
  try {
    const x = zt(localStorage.getItem("tb_bwp"), null),
      s = DvO(x) && x.d === d && CwN(x.p) != null;
    localStorage.setItem("tb_bwp", JSON.stringify({ d, v, p: s ? x.p : +p || 0 }));
  } catch {}
}
function CwDl(d, v) {
  let x = null;
  try {
    x = zt(localStorage.getItem("tb_bwp"), null);
  } catch {}
  const eq = (m, n) => Math.abs(m - n) <= 0.06,
    b = DvO(x) && x.d === d && eq(+x.v, v) && eq(v, o.bw) ? CwN(x.p) : null;
  if (b == null || (yt || []).some(r => r[8] > 0 && r[0] > d)) return;
  CwPx();
  o.bw = b;
  PrS({ w: b }, "bw");
  In();
}
