var TipT = 0;
function TipPl(n, f) {
  if (Q === "en") return n === 1 ? f[0] : f[2];
  const m = n % 10,
    h = n % 100;
  return m === 1 && h !== 11 ? f[0] : m >= 2 && m <= 4 && (h < 12 || h > 14) ? f[1] : f[2];
}
function TipF(k, v) {
  let x = a(k);
  for (const [i, j] of Object.entries(v || {})) x = x.split("{" + i + "}").join(j);
  return x;
}
function TipL(h) {
  const D = 864e5,
    N = Date.now(),
    old = k => h[k] && h[k] <= N && N - h[k] < 7 * D,
    ws = o.hist
      .filter(w => w.sets && w.sets.length)
      .slice()
      .sort((x, y) => x.s - y.s),
    L = ws[ws.length - 1];
  const sn = k => h[k] && h[k] <= N;
  if (L && N - L.s < 36 * 36e5 && !sn("pr:" + q(new Date(L.s)))) {
    const P = ws.slice(0, -1),
      W = w => w.sets.filter(x => !x[3] && +x[1] > 0 && +x[2] > 0);
    let b = null;
    for (const n of new Set(W(L).map(x => x[0]))) {
      const c = W(L).filter(x => x[0] === n),
        ps = P.flatMap(w => W(w).filter(x => o.ex[x[0]] === o.ex[n]));
      if (ps.length < 2) continue;
      const pm = Math.max(...ps.map(x => +x[1])),
        cm = Math.max(...c.map(x => +x[1])),
        nm = o.ex[n] || "";
      if (!nm) continue;
      if (cm > pm + 0.01) {
        const g = 1 + (cm - pm) / pm;
        (!b || b.g < g) &&
          (b = {
            g,
            t: TipF("💪 Новый рабочий вес: {e} — {w} (было {p}). Отличный прогресс, так держать!", {
              e: nm,
              w: Nt(cm) + " " + Z(),
              p: Nt(pm),
            }),
          });
      } else if (Math.abs(cm - pm) < 0.01) {
        const pr = Math.max(...ps.filter(x => Math.abs(+x[1] - pm) < 0.01).map(x => +x[2])),
          cr = Math.max(...c.filter(x => Math.abs(+x[1] - pm) < 0.01).map(x => +x[2]));
        if (cr > pr) {
          const g = (cr - pr) / pr;
          (!b || b.g < g) &&
            (b = {
              g,
              t: TipF("💪 {e}: {w} × {r} — на {d} больше, чем раньше на этом весе. Сила растёт!", {
                e: nm,
                w: Nt(cm) + " " + Z(),
                r: cr,
                d: cr - pr + " " + TipPl(cr - pr, [a("повтор"), a("повтора"), a("повторов")]),
              }),
            });
        }
      }
    }
    if (b) return { k: "pr:" + q(new Date(L.s)), t: b.t };
  }
  if (!old("wk")) {
    const ds = [...Array(7)].map((x, i) => q(dt(N, -(i + 1)))),
      pl = (o.plans || []).filter(x => !x.who && ds.includes(x.date)),
      dn = new Set(o.hist.map(w => q(new Date(w.s))));
    if (pl.length >= 2 && pl.every(x => x.done || dn.has(x.date)))
      return { k: "wk", t: TipF("🔥 Неделя без пропусков: {n} из {n} тренировок по плану. Отличная регулярность!", { n: pl.length }) };
  }
  if (!old("kc")) {
    const T = o.mp && o.mp.me && o.mp.me.t,
      E = o.eatT || {};
    if (T && T.k > 0) {
      const n = [...Array(7)].map((x, i) => E[q(dt(N, -(i + 1)))]).filter(x => x && x.k > 0 && Math.abs(x.k - T.k) / T.k <= 0.1).length;
      if (n >= 5) return { k: "kc", t: TipF("🥗 Калории в норме {n} из 7 дней. Именно так и строится результат.", { n }) };
    }
  }
  if (!old("bw")) {
    let t = null;
    try {
      t = Hl("");
    } catch {}
    if (t) {
      const g = t.goal === "dry" ? "loss" : t.goal,
        d = t.bwN >= 2 && t.bw1 > 0 ? t.bw0 - t.bw1 : null,
        w = t.waist && t.waist.days <= 10 ? t.waist.d : null;
      if (g === "loss" && w != null && w <= -0.5)
        return {
          k: "bw",
          t: TipF("📏 Талия: {d} см с прошлого замера. Объёмы уходят — вы на верном пути.", { d: at(Math.round(w * 10) / 10) }),
        };
      if (g === "loss" && d != null && d <= -0.2)
        return {
          k: "bw",
          t: TipF("📉 Средний вес за неделю: {d} {u}. Вы уверенно движетесь к цели.", { d: at(Math.round(BwR(d) * 10) / 10), u: Z() }),
        };
      if (g === "mass" && d != null && d >= 0.1 && d <= 0.6)
        return {
          k: "bw",
          t: TipF("📈 Средний вес за неделю: +{d} {u}. Набор идёт в хорошем темпе.", { d: at(Math.round(BwR(d) * 10) / 10), u: Z() }),
        };
    }
  }
  return null;
} /* workout reminders (owner 04.12): the time the user picked + an optional anchor; the app works out the upcoming own plans and leaves
   ready lines on the server (/api/remind): a reminder 45 min before a planned workout and, the day after a planned workout that was
   not done, one "come back" line with a short version (?go=<id>.s). Re-sent when the list changes (6–7 s after a render). */
let RM = (() => {
    try {
      return JSON.parse(localStorage.getItem("tb_rem") || "null") || {};
    } catch {
      return {};
    }
  })(),
  RemT = 0;
const RmSv = () => {
    try {
      localStorage.setItem("tb_rem", JSON.stringify(RM));
    } catch {}
  },
  RMT = [
    ["07:00", "Утром"],
    ["13:00", "В обед"],
    ["19:00", "Вечером"],
  ],
  RMA = [
    ["work", "После работы"],
    ["coffee", "Утром после кофе"],
    ["study", "После учёбы"],
  ];
const RmOk = () => {
    try {
      return !!ht && de("lite") && !Rs();
    } catch {
      return !1;
    }
  },
  RmIc =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2"/><path d="M5 4 2.5 6.5"/><path d="M19 4l2.5 2.5"/></svg>';
/* messages are off: switched off in the bot (K.remOff) or the bot can't write to the person (K.nm: blocked or never started, 23.12) */
function RmNo() {
  return !!(K.remOff || K.nm);
}
/* after /api/status: remV / tipV changed = the switch was turned in the bot (or the bot was started again) and the server dropped the list →
   send it again even if it is the same as last time ("?" = nothing we know is there) */
function RmV(e) {
  try {
    if (e.remV !== void 0 && e.remV !== (RM.v || 0)) {
      RM.v = e.remV;
      RM.h && (RM.h = "?");
      RmSv();
    }
    const st = JSON.parse(localStorage.getItem("tb_tip") || "{}") || {};
    if (e.tipV !== void 0 && e.tipV !== (st.v || 0)) {
      st.v = e.tipV;
      const p = st.p;
      if (p && p.at > Date.now()) {
        st.h && st.h[p.k] === p.at && delete st.h[p.k];
        st.p = null;
      }
      localStorage.setItem("tb_tip", JSON.stringify(st));
    }
  } catch (x) {
    ErB(x);
  }
}
function RmB() {
  if (!RmOk()) return "";
  const on = !!RM.t && !RM.off,
    cu = on && !RMT.some(x => x[0] === RM.t);
  return (
    '<div id="rmb" class="rmb"><b class="rmh"><span class="rmi">' +
    RmIc +
    "</span>" +
    a("Когда тренируетесь?") +
    '</b><p class="muted">' +
    a(
      "Million напишет в Telegram за 45 минут до запланированного занятия. Если пропустили — на следующий день предложит короткую тренировку на 20 минут, чтобы не выпадать из режима.",
    ) +
    '</p><div class="rmc">' +
    RMT.map(
      ([t, l]) =>
        '<button class="rmchip' +
        (on && RM.t === t ? " on" : "") +
        '" data-a="rmt" data-x="' +
        t +
        '">' +
        a(l) +
        " <small>" +
        t +
        "</small></button>",
    ).join("") +
    '<label class="rmchip' +
    (cu ? " on" : "") +
    '">' +
    a("Своё время") +
    ' <input type="time" id="rmtime" value="' +
    (cu ? RM.t : "") +
    '"></label></div>' +
    (on
      ? '<p class="rmq">' +
        a("После чего? Необязательно — так проще не забыть") +
        '</p><div class="rmc">' +
        RMA.map(
          ([k, l]) => '<button class="rmchip' + (RM.a === k ? " on" : "") + '" data-a="rma" data-x="' + k + '">' + a(l) + "</button>",
        ).join("") +
        "</div>"
      : "") +
    '<p class="rms">' +
    (K.remOff
      ? a("Напоминания выключены в боте — включить можно кнопкой «🔔 Напоминать снова» под любым напоминанием.")
      : K.nm
        ? a("Бот не может вам написать. Откройте бота и нажмите «Старт» или отправьте /start.") +
          ' <button class="link" data-a="rmbot">@' +
          Yn +
          "</button>"
        : on
          ? "✓ " + a("Напомню в ") + RmAt() + (RM.a ? " · " + a(RMA.find(x => x[0] === RM.a)[1]).toLowerCase() : "")
          : a("Выберите время, и Million будет напоминать о тренировках.")) +
    "</p>" +
    (on ? '<button class="link rmoff" data-a="rmoff">' + a("Не напоминать") + "</button>" : "") +
    "</div>"
  );
}
function RmAt() {
  const [h, m] = String(RM.t || "0:0")
      .split(":")
      .map(Number),
    d = new Date(2e3, 0, 1, h, m - 45);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
function RmR() {
  const b = w("#rmb");
  b && (b.outerHTML = RmB());
}
/* «Напомню в …» only after the server has answered (≤3 s: without network the list goes out later): it may say that messages are off (23.12) */
async function RmSay(s) {
  const t = RM.t;
  await Promise.race([s, new Promise(r => setTimeout(r, 3e3))]);
  RM.t === t && !RM.off && !RmNo() && tt("⏰ " + a("Напомню в ") + RmAt());
}
function RmTx(p, kind) {
  const n = (p.items || []).length,
    st = (p.items || []).reduce((t, i) => t + (i.s || []).length, 0),
    mi = Math.max(15, Math.round((st * 2.5) / 5) * 5),
    nm = String(p.name || a("Тренировка")).slice(0, 60);
  if (kind === "m")
    return (
      "🙂 " +
      a("Вчера тренировка «{p}» не случилась — бывает.").replace("{p}", nm) +
      "\n" +
      a("Вернуться проще с короткой версии: 3 упражнения, ~20 минут.")
    );
  const an = RM.a && RMA.find(x => x[0] === RM.a);
  return (
    "⏰ " +
    (an ? a(an[1]) + " · " + RM.t : a("Сегодня в ") + RM.t) +
    " — " +
    nm +
    "\n" +
    n +
    " " +
    a("упр.") +
    " · ~" +
    mi +
    " " +
    a("мин") +
    ". " +
    a("Начнём?")
  );
}
async function RemS(f) {
  try {
    if (!Ot || !ht || !B || !B.initData || o.demo || !K.ready || K.err) return;
    const D = 864e5,
      N = Date.now(),
      r = [];
    RM.mx = (RM.mx || []).slice(-20);
    if (RM.ms && RM.ms.at <= N) {
      RM.mx.includes(RM.ms.p) || RM.mx.push(RM.ms.p);
      RM.ms = null;
    }
    if (RM.t && !RM.off && !RmNo() && RmOk()) {
      const [hh, mm] = RM.t.split(":").map(Number),
        at = d => {
          const [Y, M, Dd] = d.split("-").map(Number);
          return new Date(Y, M - 1, Dd, hh, mm, 0, 0).getTime();
        },
        sc = t => Math.floor(t / 1e3),
        own = (o.plans || [])
          .filter(p => !p.who && !p.from && !p.done && p.st !== "done" && (p.items || []).length && !(o.act && o.act.pid === p.id))
          .sort((x, v) => (x.date < v.date ? -1 : 1)),
        today = mt(),
        up = own.filter(p => p.date >= today).slice(0, 8);
      for (const p of up) {
        const t = at(p.date) - 45 * 6e4;
        t > N + 6e4 && t < N + 11 * D && r.push([sc(t), RmTx(p, "w"), p.id, "w"]);
      }
      let mp = null,
        mt0 = 0;
      const yd = own.find(p => p.date === q(dt(N, -1)) && !RM.mx.includes(p.id));
      if (yd && at(today) > N + 6e4) ((mp = yd), (mt0 = at(today)));
      else {
        const nx = up.find(p => !RM.mx.includes(p.id));
        nx && ((mp = nx), (mt0 = at(q(dt(z(nx.date), 1)))));
      }
      if (mp && mt0 > N + 6e4 && mt0 < N + 11 * D) {
        r.push([sc(mt0), RmTx(mp, "m"), mp.id + ".s", "m"]);
        RM.ms = { p: mp.id, at: mt0 };
      } else RM.ms = null;
    } else RM.ms = null;
    const body = r.length ? { r, l: Q } : { cancel: 1 },
      h = JSON.stringify(body);
    if (!f && h === RM.h) return;
    if (!r.length && !RM.h) {
      RmSv();
      return;
    }
    const res = await _t("/api/remind", body);
    if (res && res.off) {
      res.nm ? (K.nm = 1) : (K.remOff = !0);
      RM.h = "";
      RM.ms = null;
      RmSv();
      RmR();
      return;
    }
    if (res && res.ok) {
      RM.h = r.length ? h : "";
      RmSv();
    }
  } catch (e) {
    ErB(e);
  }
}
document.addEventListener("visibilitychange", () => {
  document.hidden && RemS();
});
document.addEventListener("change", t => {
  const e = t.target;
  e && e.id === "rmtime" && /^\d\d:\d\d$/.test(e.value) && G.rmt(e.value);
});
/* short version (from the "come back" reminder): 3 exercises × 2 working sets; at the end «Ще 1–2 вправи» if the last workout was ≤14 days ago */
function ShPk(t) {
  const w = t.filter(x => !x[2]);
  return (w.length ? w : t).slice(0, 2).map(x => x.slice());
}
function ShD(e) {
  const sh = e.short || {},
    p = o.plans.find(x => x.id === e.pid),
    more = sh.b && p && (sh.r || []).length;
  return (
    "<h3>💪 " +
    a("Короткая версия выполнена!") +
    '</h3><p class="muted" style="margin:6px 0 14px">' +
    a("Главное — вы вернулись в ритм. Осталось нажать «Завершить тренировку».") +
    '</p><button class="btn primary wide" data-a="finishok">' +
    a("Завершить тренировку") +
    "</button>" +
    (more
      ? '<button class="btn wide" style="margin-top:8px" data-a="shmore">' +
        a("Есть силы? Ещё 1–2 упражнения (~10 мин)") +
        '</button><p class="muted" style="margin:8px 0 0;font-size:13px;text-align:center">' +
        a("Только по самочувствию — занятие и так уже засчитано.") +
        "</p>"
      : "")
  );
}
