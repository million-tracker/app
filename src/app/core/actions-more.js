Object.assign(G, {
  lbclr() {
    if (o.lwho || !LB || LB._demo) return;
    if (o.confirm !== "lbclr") {
      ((o.confirm = "lbclr"), k("warn"), A());
      return;
    }
    ((o.confirm = null), (LB = []), LbSv(), k("ok"), tt(a("Все анализы удалены")), A());
  },
  lbu(t) {
    const [k0, u] = String(t).split("~"),
      P0 = LbPref();
    P0[LbPK(k0)] = u;
    try {
      localStorage.setItem(LbPS(), JSON.stringify(P0));
    } catch {}
    (k("light"),
      H(LbMV(o._lbk), "lbm"),
      A(),
      setTimeout(() => {
        const e = w("#sheetBody .lbchw");
        e && (e.scrollLeft = 1e5);
      }, 30));
  },
  lbadv() {
    ((o.lbadv = !o.lbadv), k("light"), A());
  },
  lbcm() {
    ((o.lbcm = !o.lbcm), k("light"), A());
  },
  lbop(t) {
    ((o.lbop =
      (o.lbop === void 0 ? (LbS(o.lwho || "").sort((x, z) => (x.d < z.d ? 1 : x.d > z.d ? -1 : 0))[0] || {}).id : o.lbop) === t ? null : t),
      k("light"),
      A());
  },
  lbsec(t) {
    ((o.lsec = ["st", "all", "ok", "bad", "nr"].includes(t) ? t : "st"),
      k("light"),
      A(),
      setTimeout(() => {
        const e = w('.lbchips [aria-pressed="true"]');
        e && e.scrollIntoView({ block: "nearest", inline: "nearest" });
      }, 30));
  },
  lbbl(t) {
    ((o.confirm = null), k("light"), H(LbBl(t), "lbbl"));
  },
  lbback() {
    (k("light"), rn.length ? bg() : G.close());
  },
  lbqx() {
    ((o.lbsq = ""), k("light"));
    const e = w("#lbq");
    (e && (e.value = ""), LbQU());
  },
  cllab(t) {
    (W(), (o.tab = "lab"), (o.lwho = t || ""), (o.lsec = "st"), (o.lbsq = ""), (o.lbop = void 0), A(), window.scrollTo(0, 0));
  },
  lbadd() {
    (k("light"), H(LbAV(), "lbadd"));
  },
  lbpick() {
    const e = w("#lbf");
    e && e.click();
  },
  lbman() {
    ((o.confirm = null), (o.lbe = { who: o.lwho || "", d: mt(), it: [["", "", null, "", null, null]] }), H(LbEV(), "lbe"));
  },
  lbm(t) {
    ((o.confirm = null),
      (o._lbk = t),
      k("light"),
      H(LbMV(t), "lbm"),
      setTimeout(() => {
        const e = w("#sheetBody .lbchw");
        e && (e.scrollLeft = 1e5);
      }, 30));
  },
  lbed(t) {
    const s = LbArr().find(x => x.id === t);
    if (!s) return;
    ((o.confirm = null),
      (o.lbe = { who: o.lwho || "", id: s.id, d: s.d, lab: s.lab || "", it: (s.it || []).map(r => r.slice()) }),
      H(LbEV(), "lbe"));
  },
  lbra() {
    LbEc();
    const L0 = o.lbe.it,
      la = L0[L0.length - 1];
    ((la && !String(la[0] ?? "").trim() && (la[2] == null || la[2] === "")) || L0.push(["", "", null, "", null, null]),
      H(LbEV(), "lbe"),
      setTimeout(() => {
        const L = document.querySelectorAll("#sheetBody .lbr"),
          e = L[L.length - 1];
        e && e.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 40));
  },
  lbrd(t) {
    (LbEc(), o.lbe.it.splice(+t, 1), k("light"), H(LbEV(), "lbe"));
  },
  lbsave() {
    LbEc();
    const e = o.lbe;
    if (!e) return;
    if (!LbDok(e.d)) {
      (k("warn"), tt(a("Укажите дату анализа")), w("#lbd") && w("#lbd").focus());
      return;
    }
    if (!LbPut(e)) {
      (k("warn"), tt(a("Добавьте хотя бы один показатель с результатом")));
      return;
    }
    if (o.lbq && o.lbq.length) {
      (LbSv(e.who),
        (o.lbqs = (o.lbqs || 0) + 1),
        (o.lbe = o.lbq.shift()),
        (o.lbqi = (o.lbqi || 1) + 1),
        (o.confirm = null),
        k("ok"),
        tt("✅ " + a("Сохранено") + " · " + LbDL(e.d)),
        H(LbEV(), "lbe"));
      const sb = w("#sheet .panel");
      sb && (sb.scrollTop = 0);
      return;
    }
    LbDone((o.lbqs || 0) + 1, e.who);
  },
  lbsaveall() {
    LbEc();
    const e = o.lbe;
    if (!e) return;
    if (!LbDok(e.d)) {
      (k("warn"), tt(a("Укажите дату анализа")), w("#lbd") && w("#lbd").focus());
      return;
    }
    let n = (o.lbqs || 0) + (LbPut(e) ? 1 : 0);
    const rest = [];
    for (const q of o.lbq || []) q.nd ? rest.push(q) : LbPut(q) && n++;
    if (rest.length) {
      (LbSv(e.who),
        (o.lbqs = n),
        (o.lbq = rest.slice(1)),
        (o.lbqn = n + rest.length),
        (o.lbqi = n + 1),
        (o.lbe = rest[0]),
        (o.confirm = null),
        k("warn"),
        tt(a("На бланке не нашли дату — укажите её")),
        H(LbEV(), "lbe"));
      return;
    }
    LbDone(n, e.who);
  },
  lbsdel() {
    const e = o.lbe;
    if (!e || !e.id) return;
    if (o.confirm !== "lbsdel") {
      ((o.confirm = "lbsdel"), k("warn"), H(LbEV(), "lbe"));
      return;
    }
    o.confirm = null;
    const L = LbArr(e.who),
      i = L.findIndex(x => x.id === e.id);
    (i >= 0 && L.splice(i, 1), LbSv(e.who), (o.lbe = null), k("ok"), W(), tt(a("Исследование удалено")), A());
  },
  lbdel(t) {
    if (o.confirm !== "lbdel:" + t) {
      ((o.confirm = "lbdel:" + t), k("warn"), H(LbMV(o._lbk), "lbm"));
      return;
    }
    o.confirm = null;
    const L = LbArr(),
      D = String(t)
        .split("|")
        .map(x => x.split("~"))
        .sort((x, z) => +z[1] - +x[1]);
    let ch = 0;
    for (const [sid, j] of D) {
      const s0 = L.find(x => x.id === sid);
      s0 && s0.it[+j] && (s0.it.splice(+j, 1), (ch = 1));
    }
    for (let i = L.length - 1; i >= 0; i--) L[i].it && !L[i].it.length && L.splice(i, 1);
    ch && LbSv();
    (k("ok"), H(LbMV(o._lbk), "lbm"), A());
  },
});
Object.assign(G, {
  async dexp() {
    if (!(Ot && ht)) {
      tt(a("Выгрузка работает только в Telegram"));
      return;
    }
    if (o._dx) return;
    o._dx = 1;
    k("light");
    tt(a("Собираю данные…"));
    try {
      const D = await DxC(),
        d = JSON.stringify(D);
      try {
        await _t("/api/export", { d, l: Q });
        k("ok");
        tt(
          a("Файл отправлен в чат с ботом") + (D.unsent ? ". " + a("Последние изменения ещё не в облаке Telegram, в файл они вошли.") : ""),
        );
      } catch (e) {
        const m = String(e && e.message);
        k("warn");
        tt(
          / 429/.test(m)
            ? a("Сегодня уже было 5 выгрузок. Попробуйте завтра.")
            : / 413/.test(m)
              ? a("Данных слишком много для одного файла. Напишите нам — поможем.")
              : / 502/.test(m)
                ? a("Бот не смог отправить файл: откройте чат с ботом, нажмите «Старт» и попробуйте ещё раз.")
                : a("Не удалось отправить файл. Попробуйте ещё раз."),
        );
      }
    } catch {
      tt(a("Не удалось отправить файл. Попробуйте ещё раз."));
    } finally {
      o._dx = 0;
    }
  },
});
Object.assign(G, {
  setopen() {
    (k("light"), H("<h3>" + a("Настройки") + "</h3>" + kr(), "setg"));
  },
  pview(t) {
    const e = o.plans.find(n => n.id === t);
    if (!e) return;
    ((o._pv = t), k("light"), H('<div class="pview">' + Da(e) + "</div>", "pview"));
  },
});
{
  const __pvR = (G.__pvR = () => {
    if (Jt === "pview" && o._pv) {
      const e = o.plans.find(n => n.id === o._pv),
        b = w("#sheetBody");
      e && b && (b.innerHTML = '<div class="pview">' + Da(e) + "</div>");
    }
  });
}
function np(t) {
  const e = new Date();
  e.setHours(0, 0, 0, 0);
  let n = dt(new Date(t.s), 7);
  for (n.setHours(0, 0, 0, 0); n < e;) n = dt(n, 7);
  return q(n);
}
function Hg(t) {
  const e = [],
    n = new Map();
  for (const s of t.sets) {
    if (ce(o.ex[s[0]]) && !n.has(s[0])) {
      (n.set(s[0], e.length), e.push({ x: s[0], s: [[0, 1]], c: (t.notes && t.notes[s[0]]) || "" }));
      continue;
    }
    if (ce(o.ex[s[0]])) continue;
    if (!n.has(s[0])) {
      n.set(s[0], e.length);
      const r = { x: s[0], s: [] },
        c = t.notes && t.notes[s[0]];
      (c && (r.c = c), e.push(r));
    }
    const i = e[n.get(s[0])];
    if (i.s.length >= 12) continue;
    const l = [+s[1] || 0, +s[2] || 0, s[3] ? (s[3] === 2 ? 2 : 1) : 0];
    (s[5] ? (l[3] = s[5]) : l[2] || (l.length = 2), i.s.push(l));
  }
  return SoI(e);
}
function ap(t) {
  let e = dt(z(t.d), 7);
  const n = new Date();
  for (n.setHours(0, 0, 0, 0); e <= n;) e = dt(e, 7);
  return q(e);
}
function sp(t, e) {
  const n = o.plans.find(l => l.id === t.pid) || null,
    s = [];
  for (const [l, r, c, _i] of t.e.map((z, i) => [z[0], z[1], z[2], i])) {
    let p = o.ex.findIndex(v => v.toLowerCase() === String(l).toLowerCase());
    p < 0 && (o.ex.push(String(l).slice(0, 80)), (p = o.ex.length - 1), He());
    const d = (c || []).filter(v => v[2]).map(v => [v[0], v[1], v[2] === 2 ? 2 : 1]),
      u = (r || []).filter(v => v[1] > 0).map(v => [v[0], v[1]]),
      h = (c || []).filter(v => !v[2]).map(v => [v[0], v[1]]),
      m = e && u.length ? [...u, ...h.slice(u.length)] : h,
      AA = e && RpA(t, _i),
      S = AA ? RpM(AA, c) : [...d, ...m];
    if (!S.length) continue;
    const f = { x: p, s: SoT(S) },
      b = n && n.items.find(v => v.x === p);
    (b && (b.c && (f.c = b.c), b.st && (f.st = b.st), b.ss && (f.ss = 1)), s.push(f));
  }
  return {
    id: null,
    date: ap(t),
    name: t.n || "",
    who: Qt(t),
    items: s,
    _src: a(e ? "Составлено по факту отчёта от " : "Повтор плана от ") + E(t.d) + a(". Проверьте веса и отправьте клиенту."),
  };
}
Object.assign(G, {
  rmove(t) {
    const e = o.reps.find(i => i.id === t);
    if (!e) return;
    if (!Be(Qt(e))) return $t("coach", a("Планы для клиентов доступны в тарифе «Коуч»."), () => {});
    const n = sp(e, !0);
    if ((delete n._src, !n.items.length)) return;
    const s = n.who;
    if (o.plans.some(i => i.date === n.date && I(i.who, s))) {
      tt(a("На ") + E(n.date) + a(" у клиента уже есть план — откройте «Составить следующий план» и выберите другую дату."));
      return;
    }
    ((n.id = "p" + Date.now().toString(36)),
      o.plans.push(n),
      o.plans.sort((i, l) => (i.date < l.date ? -1 : 1)),
      jt(),
      k("ok"),
      W(),
      A(),
      jo(s),
      tt(a("План создан на ") + E(n.date)));
  },
  rnext(t) {
    const [e, n] = [t.slice(0, 1), t.slice(2)],
      s = o.reps.find(i => i.id === n);
    if (s) {
      if (!Be(Qt(s))) return $t("coach", a("Планы для клиентов доступны в тарифе «Коуч»."), () => {});
      ((o.pe = sp(s, e === "f")), (o.confirm = null), k("light"), H(Un(), "plan"));
    }
  },
});
function TgP(t) {
  const n = +t.split(":")[1],
    s = o.ex[n] || "";
  return (
    "<h3>" +
    a("Упражнение в этом плане") +
    '</h3><p class="muted" style="margin:6px 0 0">' +
    a("Заменится только в этом плане. Подходы, веса и комментарий сохранятся. Другие планы, планы клиентов и история не изменятся.") +
    '</p><input class="field" id="rnm" style="margin-top:14px" maxlength="80" value="' +
    y(s) +
    '" placeholder="' +
    a("Например, Жим лёжа") +
    '" aria-label="' +
    a("Название") +
    '" list="rnl"><datalist id="rnl">' +
    o.ex
      .filter((i, l) => l !== n && i)
      .slice(0, 400)
      .map(i => '<option value="' + y(i) + '">')
      .join("") +
    '</datalist><div class="err" id="rnerr"></div><button class="btn primary wide" style="margin-top:14px" data-a="rnsave" data-x="' +
    y(t) +
    '">' +
    a("Заменить в этом плане") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="rnall" data-x="' +
    y(t) +
    '">✏️ ' +
    a("Переименовать везде") +
    '</button><p class="note" style="margin:6px 2px 0">' +
    a(
      RnSc(t) === "c"
        ? "«Переименовать везде» — для опечатки: название изменится во всех планах клиентов. Ваши планы и история не изменятся."
        : "«Переименовать везде» — для опечатки: название изменится в ваших планах, истории и прогрессе. Планы клиентов не изменятся.",
    ) +
    '</p><button class="btn wide" style="margin-top:8px" data-a="rnback" data-x="' +
    y(t) +
    '">' +
    a("Отмена") +
    "</button>"
  );
}
const RnSc = t => (/:plan$/.test(t) && o.pe ? (o.pe.who != null ? "c" : "m") : o.act && o.act.who ? "c" : "m");
function RnS(n, e, sc) {
  const C = sc === "c",
    U = x => (x.items || []).some(i => i.x === n),
    oth =
      o.plans.some(p => (p.who != null) !== C && U(p)) ||
      (C && o.hist.some(h => (h.sets || []).some(z => z[0] === n))) ||
      (o.act && !!o.act.who !== C && (o.act.sets || []).some(z => z[0] === n));
  if (!oth) {
    ((o.ex[n] = e), He());
    return;
  }
  o.ex.push(e);
  const x = o.ex.length - 1;
  He();
  (o.plans.forEach(p => {
    (p.who != null) === C && (p.items || []).forEach(i => i.x === n && (i.x = x));
  }),
    jt());
  C ||
    o.hist.forEach(h => {
      let c = 0;
      ((h.sets || []).forEach(z => z[0] === n && ((z[0] = x), (c = 1))), c && rs(h));
    });
  o.act &&
    !!o.act.who === C &&
    ((o.act.sets || []).forEach(z => z[0] === n && (z[0] = x)),
    Array.isArray(o.act.order) && (o.act.order = o.act.order.map(z => (z === n ? x : z))),
    It());
  o.pe && (o.pe.who != null) === C && o.pe.items.forEach(i => i.x === n && (i.x = x));
}
function TgA(t, e) {
  const n = +t.split(":")[1],
    s = o.plans.filter(c => !c.who && !c.done && (c.items || []).some(p => p.x === n)).length,
    i = [...new Set(o.plans.filter(c => c.who && !c.done && (c.items || []).some(p => p.x === n)).map(c => c.who))],
    l = o.hist.filter(c => (c.sets || []).some(p => p[0] === n)).length;
  return (
    "<h3>✏️ " +
    a("Переименовать везде") +
    '</h3><p style="margin:6px 0 0"><b>«' +
    y(o.ex[n] || "") +
    "» → «" +
    y(e) +
    '»</b></p><ul class="clist" style="margin-top:10px"><li>' +
    (RnSc(t) === "c"
      ? a("Планы клиентов: ") +
        (i.length
          ? o.plans.filter(c => c.who && !c.done && (c.items || []).some(p => p.x === n)).length + " (" + i.map(y).join(", ") + ")"
          : "0") +
        '</li></ul><p class="note">' +
        a("Клиенты увидят новое название, когда вы отправите им план ещё раз.") +
        " " +
        a("Ваши планы и история не изменятся.") +
        "</p>"
      : a("Ваши планы: ") +
        s +
        "</li><li>" +
        a("Тренировки в истории: ") +
        l +
        '</li></ul><p class="note">' +
        a("Планы клиентов не изменятся.") +
        "</p>") +
    '<input type="hidden" id="rnm" value="' +
    y(e) +
    '"><div class="err" id="rnerr"></div><button class="btn primary wide" style="margin-top:14px" data-a="rnallgo" data-x="' +
    y(t) +
    '">' +
    a("Переименовать везде") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="ren" data-x="' +
    y(t) +
    '">' +
    a("Назад") +
    "</button>"
  );
}
function Tg(t) {
  if (/^ex:\d+:plan$/.test(t) && o.pe) return TgP(t);
  const e = t.startsWith("ex:"),
    n = e ? +t.split(":")[1] : null,
    s = e ? o.ex[n] : t === "act" ? (o.act && o.act.pname) || "" : (o.hist.find(i => i.id === t.slice(2)) || {}).pname || "";
  return (
    "<h3>" +
    a(e ? "Название упражнения" : "Название тренировки") +
    "</h3>" +
    (e
      ? '<p class="muted" style="margin:6px 0 0">' + a("Изменится везде: в истории, планах и прогрессе.") + "</p>"
      : '<p class="muted" style="margin:6px 0 0">' +
        a("Например, «Верх тела» или «Ноги, тяжёлый день». Попадёт в отчёт тренеру.") +
        "</p>") +
    '<input class="field" id="rnm" style="margin-top:14px" maxlength="' +
    (e ? 80 : 60) +
    '" value="' +
    y(s) +
    '" placeholder="' +
    a(e ? "Например, Жим лёжа" : "Без названия") +
    '" aria-label="' +
    a("Название") +
    '"><div class="err" id="rnerr"></div><button class="btn primary wide" style="margin-top:14px" data-a="rnsave" data-x="' +
    y(t) +
    '">' +
    a("Сохранить") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="rnback" data-x="' +
    y(t) +
    '">' +
    a("Отмена") +
    "</button>"
  );
}
function op(t) {
  const e = t.split(":");
  if (e[0] === "ex" && e[2] === "plan" && o.pe) return H(Un(), "plan");
  const n = e[0] === "w" ? e[1] : e[0] === "ex" && e[2] === "w" ? e[3] : null,
    s = n && o.hist.find(i => i.id === n);
  if (s) return H(ps(s), "wk:" + s.id);
  (W(), A());
}
(Object.assign(G, {
  ren(t) {
    (t.endsWith(":plan") && typeof Et == "function" && Et(),
      H(Tg(t), "ren"),
      setTimeout(() => {
        const e = w("#rnm");
        e && (e.focus(), e.select());
      }, 60));
  },
  rnback(t) {
    op(t);
  },
  exfix() {
    const t = Si();
    ((o._exfix = t), H(Ai(t, !1), "exfix"));
  },
  exfixgo() {
    const t = o._exfix || Si();
    (vr(t), k("ok"), A(), H(Ai(t, !0), "exfix"));
  },
  exfixundo() {
    let t = [];
    try {
      t = JSON.parse(localStorage.getItem("tb_exfix_undo") || "[]");
    } catch {}
    for (const e of t) o.ex[e.i] === e.to.slice(0, 80) && (o.ex[e.i] = e.from);
    He();
    try {
      localStorage.removeItem("tb_exfix_undo");
    } catch {}
    (k("ok"), A(), W(), tt(a("Названия возвращены")));
  },
  rnswap(t) {
    const [e, n] = t.split(":").map(Number);
    o.pe &&
      (o.pe.items.forEach(s => {
        s.x === e && (s.x = n);
      }),
      (o.pe._dup = null),
      k("ok"),
      H(Un(), "plan"),
      tt(a("Упражнение заменено")));
  },
  rnall(t) {
    const e = (w("#rnm").value || "").replace(/\s+/g, " ").trim(),
      n = +t.split(":")[1];
    if (!e) {
      w("#rnerr").textContent = a("Впишите название.");
      return;
    }
    if (e === o.ex[n]) {
      op(t);
      return;
    }
    H(TgA(t, e), "ren");
  },
  rnallgo(t) {
    G.rnsaveAll(t);
  },
  rnsave(t) {
    if (!(/^ex:\d+:plan$/.test(t) && o.pe)) return G.rnsaveAll(t);
    const e = (w("#rnm").value || "").replace(/\s+/g, " ").trim(),
      n = +t.split(":")[1];
    if (!e) {
      w("#rnerr").textContent = a("Впишите название.");
      return;
    }
    if (e === o.ex[n]) {
      op(t);
      return;
    }
    if (!Pa(e, "#rnm", "rnsave", t)) return;
    let s = o.ex.findIndex(i => i.toLowerCase() === e.toLowerCase());
    if (s >= 0 && s !== n && o.pe.items.some(i => i.x === s)) {
      w("#rnerr").textContent = a("Это упражнение уже есть в этом плане.");
      return;
    }
    (s < 0 && (o.ex.push(e.slice(0, 80)), (s = o.ex.length - 1), He()),
      o.pe.items.forEach(i => {
        i.x === n && (i.x = s);
      }),
      k("ok"),
      H(Un(), "plan"),
      tt(a("Упражнение заменено")));
  },
  rnsaveAll(t) {
    const e = (w("#rnm").value || "").replace(/\s+/g, " ").trim();
    if (t.startsWith("ex:")) {
      const n = +t.split(":")[1];
      if (!e) {
        w("#rnerr").textContent = a("Впишите название.");
        return;
      }
      if (!Pa(e, "#rnm", "rnsave", t)) return;
      const s = o.ex.findIndex((i, l) => l !== n && i.toLowerCase() === e.toLowerCase());
      if (s >= 0) {
        const i = t.endsWith(":plan") && o.pe,
          l = i && o.pe.items.some(r => r.x === s);
        w("#rnerr").innerHTML =
          '<div class="dupbox" style="margin-top:4px"><b>⚠️ «' +
          y(o.ex[s]) +
          "» " +
          a("уже есть в списке упражнений.") +
          "</b>" +
          (i
            ? l
              ? "<p>" + a("Это упражнение уже есть в этом плане.") + "</p>"
              : "<p>" +
                a("Можно заменить упражнение в этом плане — подходы, веса и комментарий сохранятся.") +
                '</p><button class="btn primary wide" data-a="rnswap" data-x="' +
                n +
                ":" +
                s +
                '">🔄 ' +
                a("Заменить в плане на «") +
                y(o.ex[s]) +
                "»</button>"
            : "<p>" +
              a("Выберите другое название. Чтобы поставить это упражнение в план, откройте план и нажмите ✎ рядом с упражнением.") +
              "</p>") +
          "</div>";
        return;
      }
      RnS(n, e.slice(0, 80), RnSc(t));
    } else if (t === "act") {
      if (!o.act) return W();
      (e ? (o.act.pname = e.slice(0, 60)) : delete o.act.pname, It());
    } else {
      const n = o.hist.find(s => s.id === t.slice(2));
      n && (e ? (n.pname = e.slice(0, 60)) : delete n.pname, rs(n));
    }
    (k("ok"), A(), op(t));
  },
}),
  Object.assign(G, {
    hf(t) {
      ((o.hf = t), (o.hlim = 30));
      try {
        localStorage.setItem("tb_hf", t);
      } catch {}
      (k("light"), A());
    },
    lasthide() {
      o.lastHide = !o.lastHide;
      try {
        localStorage.setItem("tb_lasthide", o.lastHide ? "1" : "0");
      } catch {}
      (k("light"), A());
    },
  }),
  Object.assign(G, {
    ptog(t) {
      (o.pOpen.has(t) ? o.pOpen.delete(t) : o.pOpen.add(t), k("light"), A());
    },
    pwk(t) {
      PwKo(t);
    },
    pwkdel(t) {
      const D = o._pwk;
      if (!D) return;
      PwKi();
      const r = D.rows[+t];
      if (!r) return;
      ((r[2] = r[2] ? 0 : 1), k("light"));
      const P = w(".panel"),
        y0 = P ? P.scrollTop : 0;
      ((w("#sheetBody").innerHTML = PwKv()), P && (P.scrollTop = y0));
    },
    pwksave() {
      PwKs();
    },
    pwkmv() {
      const D = o._pwk;
      if (!D || !D.c) return;
      const g = AlN(D.c, D.n),
        L = [];
      for (const p of To()) for (const q of p.sets) q.n !== g && !L.includes(q.n) && L.push(q.n);
      k("light");
      H(
        "<h3>⇄ " +
          a("Объединить с другим упражнением") +
          '</h3><p style="margin:6px 0 0"><b>«' +
          y(D.n) +
          '»</b> →</p><p class="muted" style="margin:6px 0 12px">' +
          a("Все тренировки этого упражнения перейдут в выбранное: график и рекорды пойдут одной линией.") +
          " " +
          a("Исправление видите только вы: дневник клиента не изменится.") +
          "</p>" +
          (L.length
            ? '<div class="stack">' +
              L.map(
                n =>
                  '<button class="btn wide" style="justify-content:flex-start;text-align:left" data-a="pwkmvgo" data-x="' +
                  y(n) +
                  '">' +
                  y(n) +
                  "</button>",
              ).join("") +
              "</div>"
            : '<p class="kbnote">' + a("Других упражнений у клиента пока нет.") + "</p>") +
          '<button class="btn wide" style="margin-top:12px" data-a="pwkback">' +
          a("Назад") +
          "</button>",
        "pwk",
      );
    },
    pwkback() {
      o._pwk && H(PwKv(), "pwk");
    },
    pwkmvgo(t) {
      const D = o._pwk;
      if (!D || !D.c || !t) return;
      const c = String(D.c).toLowerCase();
      if (AlN(D.c, t) === D.n) return;
      o.cfx = o.cfx || {};
      const m = (o.cfx._al = o.cfx._al || {});
      (m[c] = m[c] || {})[D.n] = String(t);
      (CfxW(), (o._pwk = null), (o.gex = AlN(D.c, t)), k("ok"), W(), A(), tt("✅ " + a("Упражнения объединены")));
    },
    pwkal() {
      const D = o._pwk;
      if (!D || !D.c) return;
      const c = String(D.c).toLowerCase(),
        m = o.cfx && o.cfx._al;
      m && m[c] && (delete m[c][D.n], Object.keys(m[c]).length || delete m[c]);
      (CfxW(), (o._pwk = null), (o.gex = D.n), k("ok"), W(), A(), tt("↺ " + a("Упражнение снова отдельно")));
    },
  }),
  document.addEventListener("input", t => {
    const e = t.target && t.target.id,
      M = { mcp2: "mck", mcf: "mck", mcc: "mck", fp: "fk", ff: "fk", fc: "fk" },
      K = { mck: ["#mcp2", "#mcf", "#mcc"], fk: ["#fp", "#ff", "#fc"] };
    if (e === "mck" || e === "fk") {
      delete t.target.dataset.av;
      return;
    }
    const kk = M[e];
    if (!kk) return;
    const k = w("#" + kk);
    if (!k) return;
    if (k.value !== "" && k.dataset.av !== k.value) return;
    const n = i => At((w(i) || {}).value, 0, 1e3) || 0,
      [p, f, c] = K[kk].map(n);
    if (!(p || f || c)) {
      k.dataset.av === k.value && ((k.value = ""), delete k.dataset.av);
      return;
    }
    const v = String(Math.round(p * 4 + f * 9 + c * 4));
    ((k.value = v), (k.dataset.av = v));
  }),
  document.addEventListener("input", t => {
    const e = t.target && t.target.id;
    if (e === "tp" || e === "tf" || e === "tc") {
      const n = i => At((w(i) || {}).value, 0, 2e3) || 0,
        s = w("#tk");
      s && (n("#tp") || n("#tf") || n("#tc")) && (s.value = Math.round(n("#tp") * 4 + n("#tf") * 9 + n("#tc") * 4));
    }
    (e === "tk" || e === "tp" || e === "tf" || e === "tc") && MshU();
  }),
  document.addEventListener("input", t => {
    if (t.target && t.target.id === "clqh") {
      o.clq = t.target.value;
      const e = t.target.selectionStart;
      A();
      const n = w("#clqh");
      if (n) {
        n.focus();
        try {
          n.setSelectionRange(e, e);
        } catch {}
        window.MkSc && MkSc(n);
      }
      return;
    }
  }),
  document.addEventListener("change", t => {
    if (t.target && t.target.dataset && t.target.dataset.lb) {
      const e = t.target.files && t.target.files[0];
      (LbP(e, t.target.dataset.lb), (t.target.value = ""));
      return;
    }
  }),
  document.addEventListener("change", t => {
    const e = t.target && t.target.id;
    e === "gsteps" && o.gen ? ae() : e === "csteps" && o._calc && (Ke(), t.target.classList.remove("ferr"));
  }),
  (() => {
    const SY = () => {
      const p = document.querySelector("#sheet:not([hidden]) .panel");
      return (p ? p.scrollTop : 0) + scrollY;
    };
    window.__PD = null;
    document.addEventListener(
      "pointerdown",
      e => {
        const b = e.target.closest && e.target.closest("[data-a]");
        window.__PD = { a: b && b.dataset.a, x: b && b.dataset.x, t: Date.now(), cx: e.clientX, cy: e.clientY, sy: SY() };
      },
      !0,
    );
    window.__DZ = (e, t) => {
      const A = e.dataset.a;
      if (!(
        e.classList.contains("danger") || /^(rdel|delwk|pdel|cldel|cedel|mcdel|mpdel|mpclear|mpempty|gclear|fdelx|setdel|shoff)$/.test(A)
      ))
        return !1;
      if (!t.isTrusted) return !1;
      const P = window.__PD;
      if (
        !P ||
        Date.now() - P.t > 2500 ||
        P.a !== A ||
        (P.x || "") !== (e.dataset.x || "") ||
        Math.abs(SY() - P.sy) > 6 ||
        (t.clientX && Math.hypot(t.clientX - P.cx, t.clientY - P.cy) > 14)
      )
        return !0;
      const k = A + "|" + (e.dataset.x || ""),
        L = window.__DZl;
      if (L && L.k === k && Date.now() - L.t < 500) return !0;
      window.__DZl = { k, t: Date.now() };
      return !1;
    };
  })());
