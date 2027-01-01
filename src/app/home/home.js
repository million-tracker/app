function Mi() {
  return o._trash
    ? Promise.resolve(o._trash)
    : nt.get(["wtrash"]).then(t => {
        let e = zt(t.wtrash, null);
        if (!Array.isArray(e))
          try {
            e = JSON.parse(BkG("wtrash") || "[]");
          } catch {
            e = [];
          }
        /* deleted while the list could not be read (up): added now */
        e = [...TrP(), ...(Array.isArray(e) ? e : [])].filter(
          (n, i, L) => n && n.w && L.findIndex(x => x && x.w && x.w.id === n.w.id) === i,
        );
        return ((o._trash = e.filter(n => n && n.w && n.at > Date.now() - 30 * 864e5)), o._trash);
      });
}
function gr() {
  const t = JSON.stringify((o._trash || []).slice(0, 5));
  nt.set("wtrash", t);
  try {
    localStorage.removeItem("tb_trp_" + PjU());
  } catch {}
  try {
    BkS("wtrash", t);
  } catch {}
}
function up(t) {
  Mi()
    .then(e => {
      ((o._trash = [{ at: Date.now(), w: t }, ...e.filter(n => n.w.id !== t.id)].slice(0, 5)), gr(), A());
    })
    .catch(() => {
      /* the list could not be read: it is not replaced, the workout waits on the phone (24.12) */
      try {
        LsW("tb_trp_" + PjU(), JSON.stringify([{ at: Date.now(), w: t }, ...TrP()].slice(0, 5)));
      } catch {}
    });
}
const TrP = () => {
  const L = zt(localStorage.getItem("tb_trp_" + PjU()), null);
  return Array.isArray(L) ? L.filter(n => n && n.w && n.w.id) : [];
};
function mr() {
  const t = o._trash || [];
  return (
    "<h3>🗑 " +
    a("Недавно удалённые") +
    '</h3><p class="muted" style="margin:6px 0 12px;font-size:14px">' +
    a("Удалённые тренировки хранятся 30 дней. Нажмите «Вернуть», чтобы восстановить.") +
    "</p>" +
    (t.length
      ? '<div class="stack" style="gap:8px">' +
        t
          .map(e => {
            const n = e.w,
              s = new Date(n.s),
              i = new Set(n.sets.map(l => l[0])).size;
            return (
              '<div class="bwrow"><span><b>' +
              s.getDate() +
              " " +
              ie[s.getMonth()] +
              "</b> · " +
              y(
                n.pname ||
                  n.sets
                    .map(l => o.ex[l[0]])
                    .filter((l, r, c) => l && c.indexOf(l) === r)
                    .slice(0, 2)
                    .join(", "),
              ) +
              " · " +
              i +
              " " +
              a("упр.") +
              '</span><button class="go" data-a="wundel" data-x="' +
              y(n.id) +
              '">' +
              a("Вернуть") +
              "</button></div>"
            );
          })
          .join("") +
        "</div>"
      : '<p class="muted">' + a("Пусто.") + "</p>") +
    '<button class="btn wide" style="margin-top:14px" data-a="close">' +
    a("Закрыть") +
    "</button>"
  );
}
const fr =
  "гравітрон гравітроні гравитрон гравитроне хаммер хамері хаммере тренажер тренажері тренажере гантелями гантелей гантелі гантели гантелью гантеллю штангою штангой штанги кросовер кросовері кроссовер кроссовере блоці блоке блока лежачи лежа лёжа сидячи сидя стоячи стоя нахилі наклоне похилій наклонной підтягування подтягивания віджимання отжимания присідання приседания розгинання разгибание згинання сгибание зведення сведение розведення разведение тяга тяги жим махи випади выпады сідниць ягодиц сідничний ягодичный біцепс бицепс трицепс дельти дельты дельт горизонтального вертикального верхнього верхнего нижнього нижнего румунська румынская болгарські болгарские гіперекстензія гиперэкстензия скручування скручивания планка литки икры ніг ног рук плечі плечи спини спины грудей груди преса пресса гоблет станова становая французький французский молотки молотком розводка разводка пуловер шраги підйом подъём підйоми подъёмы відведення отведение приведення приведение".split(
    " ",
  );
function br(t, e) {
  if (t === e) return 0;
  if (Math.abs(t.length - e.length) > 2) return 9;
  const n = t.length,
    s = e.length;
  let i = Array.from({ length: s + 1 }, (l, r) => r);
  for (let l = 1; l <= n; l++) {
    const r = [l];
    for (let c = 1; c <= s; c++) r[c] = Math.min(i[c] + 1, r[c - 1] + 1, i[c - 1] + (t[l - 1] === e[c - 1] ? 0 : 1));
    i = r;
  }
  return i[s];
}
let qs = null;
const yr = new Set([
  "",
  "а",
  "у",
  "ю",
  "я",
  "ы",
  "и",
  "і",
  "ї",
  "е",
  "є",
  "о",
  "й",
  "ой",
  "ою",
  "ей",
  "ям",
  "ах",
  "ях",
  "ом",
  "ам",
  "ем",
  "ів",
  "ий",
  "ій",
  "ые",
  "ої",
  "ій",
  "ої",
  "ая",
  "ое",
  "их",
  "ым",
  "им",
  "ую",
  "юю",
  "ов",
  "ев",
  "ья",
  "ье",
  "ьи",
  "ке",
  "ці",
  "ки",
  "ку",
  "ка",
  "ах",
  "ам",
  "s",
  "es",
  "ed",
  "ing",
]);
function hp() {
  if (qs) return qs;
  qs = new Set();
  const t = e =>
    String(e || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .split(/[^a-zа-яіїєґ'’]+/i)
      .forEach(n => {
        n.length >= 3 && qs.add(n);
      });
  const tL = e => {
    t(e);
    try {
      t(g.uk[e]);
      t(g.en[e]);
    } catch {}
  };
  for (const e of Object.values(xs)) e.forEach(tL);
  fr.forEach(t);
  try {
    sr.forEach(tL);
  } catch {}
  return (
    [
      "пресс",
      "прес",
      "преса",
      "блоку",
      "блоке",
      "блоці",
      "смита",
      "сміта",
      "смітом",
      "хаммер",
      "кроссовер",
      "кросовер",
      "тренажер",
      "тренажёр",
      "скакалка",
      "штанга",
      "гантель",
      "гиря",
      "гирей",
      "гирею",
      "резинка",
      "резинкой",
      "петли",
      "петлях",
      "фитбол",
      "фітбол",
      "турник",
      "турнику",
      "брусья",
      "брусьях",
      "бруси",
      "брусах",
    ].forEach(t),
    qs
  );
}
function wr(t) {
  const e = hp();
  let n = !1;
  const s = String(t || "")
    .split(/([^a-zA-Zа-яА-ЯёЁіІїЇєЄґҐ'’]+)/)
    .map(i => {
      const l = i.toLowerCase().replace(/ё/g, "е");
      if (l.length < 5 || !/^[a-zа-яіїєґ'’]+$/i.test(l) || e.has(l)) return i;
      const r = l.length >= 9 ? 2 : 1;
      let c = null,
        p = 9;
      for (const d of e) {
        if (Math.abs(d.length - l.length) > r || d[0] !== l[0]) continue;
        let u = 0;
        for (; u < l.length && l[u] === d[u];) u++;
        if (u >= Math.min(l.length, d.length) - 2 && yr.has(l.slice(u)) && yr.has(d.slice(u))) continue;
        const h = br(l, d);
        if (h < p && ((p = h), (c = d), h === 1)) break;
      }
      return !c || p > r ? i : ((n = !0), i[0] === i[0].toUpperCase() ? c.charAt(0).toUpperCase() + c.slice(1) : c);
    });
  return n ? s.join("") : null;
}
function Pa(t, e, n, s) {
  const i = wr(t);
  if ((document.querySelectorAll(".exsug").forEach(r => r.remove()), !i)) return !0;
  const l = w(e);
  if ((k("warn"), l)) {
    l.style.borderColor = "#FF6B6B";
    const r = document.createElement("div");
    ((r.className = "exsug"),
      (r.innerHTML =
        "⚠️ " +
        a("Похоже, в названии ошибка — такое название не сохранится.") +
        "<br>" +
        a("Правильно: ") +
        "<b>" +
        y(i) +
        '</b> <button class="link" data-a="exsug" data-x="' +
        y(JSON.stringify({ s: e, v: i, a: n, g: s ?? null })) +
        '">' +
        a("Исправить") +
        "</button>"),
      (l.closest(".bcm,.newex,label") || l).insertAdjacentElement("afterend", r));
  } else tt(a("Похоже, в названии ошибка: ") + i);
  return !1;
}
function Si() {
  const t = new Map(),
    SiK = new Set();
  for (const c of o.hist) for (const p of c.sets) t.set(p[0], (t.get(p[0]) || 0) + 1);
  for (const c of o.plans) for (const p of c.items || []) t.set(p.x, (t.get(p.x) || 0) + 1);
  const e = new Map(),
    n = (c, p) => {
      ((c = c.toLowerCase().replace(/ё/g, "е")), c.length >= 4 && e.set(c, (e.get(c) || 0) + p));
    };
  for (const c of Object.values(xs).concat([sr]))
    for (const p of c)
      [p, g.uk[p], g.en[p]].forEach(
        q =>
          q &&
          String(q)
            .split(/[\s(),/·.+-]+/)
            .forEach(d => (n(d, 5), SiK.add(d.toLowerCase().replace(/ё/g, "е")))),
      );
  (fr.forEach(c => n(c, 5)),
    o.ex.forEach((c, p) =>
      String(c || "")
        .split(/[\s(),/·.+-]+/)
        .forEach(d => n(d, 1 + (t.get(p) || 0) / 4)),
    ));
  const s = c => {
      const p = c.toLowerCase().replace(/ё/g, "е");
      if (p.length < 5 || SiK.has(p) || !/^[a-zа-яіїєґ'’]+$/i.test(p)) return c;
      const d = e.get(p) || 0;
      let u = null,
        h = 0;
      const m = /^(и|і)$|^(і|и)$/;
      let f = 9;
      for (const [b, v] of e) {
        if (b === p || b[0] !== p[0] || b.length < 5) continue;
        const x = br(p, b);
        if (x !== 1 || !(v > Math.max(3, d * 3))) continue;
        let M = 0;
        for (; M < p.length && p[M] === b[M];) M++;
        if (
          !(Math.abs(p.length - b.length) === 1 && p.replace(/(.)\1+/g, "$1") === b.replace(/(.)\1+/g, "$1")) &&
          M >= Math.min(p.length, b.length) - 2
        )
          continue;
        const j = [...new Set([...p].filter(N => !b.includes(N)).concat([...b].filter(N => !p.includes(N))))].sort().join("");
        /^(иі|еє|иы|еэ|ъь)$/.test(j) || ((x < f || (x === f && v > h)) && ((u = b), (h = v), (f = x)));
      }
      return u ? (c[0] === c[0].toUpperCase() ? u[0].toUpperCase() + u.slice(1) : u) : c;
    },
    i = [];
  (o.ex.forEach((c, p) => {
    if (!c) return;
    const d = {
        a: "а",
        e: "е",
        o: "о",
        p: "р",
        c: "с",
        x: "х",
        y: "у",
        i: "і",
        A: "А",
        E: "Е",
        O: "О",
        P: "Р",
        C: "С",
        X: "Х",
        T: "Т",
        H: "Н",
        K: "К",
        M: "М",
        B: "В",
        I: "І",
      },
      h = String(c)
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[A-Za-zА-Яа-яІіЇїЄєҐґЁё]+/g, m =>
          /[А-Яа-яІіЇїЄєҐґЁё]/.test(m) && /[A-Za-z]/.test(m) ? m.replace(/[A-Za-z]/g, f => d[f] || f) : m,
        )
        .replace(/[A-Za-zА-Яа-яІіЇїЄєҐґЁё'’]+/g, s);
    h !== c && i.push({ i: p, from: c, to: h });
  }),
    o.ex.forEach((c, p) => {
      if (!c) return;
      const d = i.find(m => m.i === p),
        u = d ? d.to : c,
        h = wr(u);
      h && h !== u && (d ? (d.to = h) : i.push({ i: p, from: c, to: h }));
    }));
  const l = c => {
      const p = i.find(d => d.i === c);
      return p ? p.to : o.ex[c];
    },
    r = new Map();
  o.ex.forEach((c, p) => {
    if (!c) return;
    const d = Re(l(p)).replace(/[’`]/g, "'");
    (r.has(d) || r.set(d, []), r.get(d).push(p));
  });
  for (const c of r.values()) {
    if (c.length < 2) continue;
    const p = c.slice().sort((u, h) => (t.get(h) || 0) - (t.get(u) || 0))[0],
      d = l(p);
    for (const u of c)
      if (l(u) !== d) {
        const h = i.find(m => m.i === u);
        h ? (h.to = d) : i.push({ i: u, from: o.ex[u], to: d });
      }
  }
  return i.filter(c => c.from !== c.to);
}
function vr(t) {
  if (t.length) {
    try {
      localStorage.setItem("tb_exfix_undo", JSON.stringify(t));
    } catch {}
    for (const e of t) o.ex[e.i] = e.to.slice(0, 80);
    He();
  }
}
function Ai(t, e) {
  const n = t
    .map(
      s =>
        '<div class="bwrow" style="pointer-events:none;flex-wrap:wrap"><span style="text-decoration:line-through;color:var(--muted)">' +
        y(s.from) +
        "</span><span>→ <b>" +
        y(s.to) +
        "</b></span></div>",
    )
    .join("");
  return (
    "<h3>✏️ " +
    a(e ? "Названия упражнений исправлены" : "Исправить названия упражнений") +
    '</h3><p class="muted" style="margin:6px 0 12px;font-size:14px">' +
    a("Опечатки исправлены, одинаковые упражнения объединены под одним названием — история и рекорды теперь общие.") +
    "</p>" +
    (t.length
      ? '<div class="stack" style="gap:6px">' + n + "</div>"
      : '<p class="muted">' + a("Опечаток и повторов не найдено.") + "</p>") +
    (e
      ? '<button class="btn primary wide" style="margin-top:14px" data-a="close">' +
        a("Готово") +
        "</button>" +
        (t.length ? '<button class="btn wide" style="margin-top:8px" data-a="exfixundo">' + a("Отменить изменения") + "</button>" : "")
      : (t.length
          ? '<button class="btn primary wide" style="margin-top:14px" data-a="exfixgo">' + a("Исправить") + " (" + t.length + ")</button>"
          : "") +
        '<button class="btn wide" style="margin-top:8px" data-a="close">' +
        a("Закрыть") +
        "</button>")
  );
}
function gp() {
  try {
    if (localStorage.getItem("tb_exfix2")) return;
    localStorage.setItem("tb_exfix2", "1");
  } catch {
    return;
  }
  if (!o.ex || !o.ex.length) return;
  const t = Si();
  t.length && (vr(t), A(), w("#sheet").hidden && H(Ai(t, !0), "exfix"));
}
function rs(t) {
  (nt.set("w_" + t.id, JSON.stringify(t)), Ao());
}
async function mp() {
  const t = await nt.get(["ex", "idx", "act", "cfg", "plans", "seen", "ridx", "cl", "cfx", "quar", "cik"]);
  for (const f of [() => DvQL(t.quar), DvGen, DvOnb])
    try {
      f();
    } catch (x) {
      ErB(x); /* the quarantine is for broken records, it never stops the start (24.12) */
    }
  ((CK = CkP(t.cik, ["m", "w", "l", "a"])), (CKJ = JSON.stringify(CK)));
  ((o.ex = zt(t.ex, [])),
    (o.cfx = (() => {
      let c = zt(t.cfx, null);
      if (!c || typeof c != "object")
        try {
          c = JSON.parse((BkOw().cfx === PjU() && localStorage.getItem("tb_cfxb")) || "{}");
        } catch {
          c = {};
        }
      return c && typeof c == "object" ? c : {};
    })()),
    (o.act = zt(t.act, null)),
    (() => {
      let m = null;
      try {
        m = zt(localStorage.getItem("tb_actm"), null);
      } catch {}
      if (!o.act) {
        if (m)
          try {
            localStorage.removeItem("tb_actm");
          } catch {}
      } else if (m && m.id === o.act.id && (m._sv || 0) > (o.act._sv || 0)) ((o.act = m), nt.set("act", JSON.stringify(m)));
    })(),
    (o.act = DvAct(o.act)),
    (o.plans = (() => {
      const r = d => d && typeof d.date == "string" && Array.isArray(d.items),
        c =
          !!CqX.plans ||
          (!t.plans && Ce.plans > 0) ||
          (!!t.plans &&
            (() => {
              try {
                return (JSON.parse(t.plans), !1);
              } catch {
                return !0;
              }
            })());
      let p = Ca(t.plans, r) || [];
      const PB = PlB(r, t.plans, c);
      SyX && !PB && !c && SyPx(p) && SyKeep("plans", JSON.stringify(p), t.plans);
      PB && ((p = PB), CqE.plans || setTimeout(() => jt(), 1500));
      if (c && !PB) {
        let d = null;
        try {
          d = BkR("plans", new Set(p.map(h => h.id)), r);
        } catch {}
        if (d) {
          const u = new Set(p.map(h => h.id));
          for (const h of d) u.has(h.id) || p.push(h);
        }
        ((o._salv = p.length),
          setTimeout(() => {
            (jt(), tt(a("Список планов был повреждён при сохранении. Восстановлено планов: ") + p.length));
          }, 1500));
      }
      return p;
    })()),
    (o.seen = zt(t.seen, [])),
    (o.cl = (() => {
      const L = Ca(t.cl, r => r && typeof r.n == "string") || [];
      DvCl(L) && setTimeout(an, 1500);
      return L;
    })()),
    o.plans.forEach(r => DvO(r) && Array.isArray(r.items) && r.items.forEach(x => DvO(x) && Co(x))),
    o.act && o.act.plan && o.act.plan.forEach(Co));
  const e = zt(t.cfg, {});
  ((o.restSec = e.rest || 90),
    (o.demo = !!e.demo),
    (o.bw = e.bw || 0),
    (o.met = e.met || 5),
    (o.unit = "kg"),
    (o.lang = e.lang),
    (o.snd = e.snd !== !1));
  PrInit();
  {
    let r = null;
    try {
      r = localStorage.getItem("tb_lang");
    } catch {}
    if (!r && e.lang && e.lang !== Q && /^(ru|uk|en)$/.test(e.lang))
      try {
        (localStorage.setItem("tb_lang", e.lang), location.reload());
        return;
      } catch {}
  }
  const n = zt(t.idx, []),
    s = [];
  for (let r = 0; r < n.length; r += 40) {
    const c = n.slice(r, r + 40),
      p = await nt.get(c.map(d => "w_" + d));
    for (const d of c) {
      const v = p["w_" + d];
      let u = zt(v, null);
      u == null && v && DvQA("hist", "json", v);
      u != null && (u = DvW(u, d)) && s.push(u);
    }
  }
  o.hist = s.sort((r, c) => c.s - r.s);
  DvW.q && ((DvW.q = 0), setTimeout(Ao, 1500));
  {
    const r = new Map();
    for (const c of o.hist) {
      const p = r.get(c.id);
      (!p || (c.e || 0) < (p.e || 0)) && r.set(c.id, c);
    }
    (r.size < o.hist.length && ((o.hist = o.hist.filter(c => r.get(c.id) === c)), Ao()),
      o.act && r.has(o.act.id) && ((o.act = null), It()));
  }
  const i = zt(t.ridx, []),
    l = [];
  for (let r = 0; r < i.length; r += 40) {
    const c = i.slice(r, r + 40),
      p = await nt.get(c.map(d => "r_" + d));
    for (const d of c) {
      const v = p["r_" + d];
      let u = zt(v, null);
      u == null && v && DvQA("reps", "json", v);
      u != null && (u = DvR(u, d)) && l.push(u);
    }
  }
  (l.forEach(r =>
    r.e.forEach(c => {
      Array.isArray(c[2]) && !Array.isArray(c[2][0]) && (c[2] = Array.from({ length: c[2][0] }, () => [c[2][2], c[2][1]]));
    }),
  ),
    (o.reps = l.sort((r, c) => c.at - r.at)));
  DvR.q && ((DvR.q = 0), setTimeout(Gs, 1500));
  SyX && (SyF(SyX, 1), (SyX = null));
  DvPl(o.plans) && setTimeout(jt, 1500);
  BrEx();
  try {
    CiMig();
  } catch (x) {
    ErR("ci mig: " + x.message, x.stack);
  }
  {
    const r = q(dt(new Date(), -365)),
      c = o.plans.length;
    ((o.plans = o.plans.filter(p => !(typeof p.date == "string" && p.date < r))), o.plans.length !== c && jt());
  }
  (PjL(), se && setTimeout(CqA, 4e3), !ht && !o.ex.length && !o.hist.length && !o.act && fp());
}
function fp() {
  o.ex = [a("Жим лёжа"), a("Присед со штангой"), a("Тяга верхнего блока"), a("Жим гантелей сидя")];
  const t = 864e5,
    e = Date.now(),
    n = [
      [0, 2, 3],
      [1, 0, 2],
      [0, 3, 1],
    ],
    s = [80, 100, 55, 22];
  for (let i = 0; i < 8; i++) {
    const l = e - (23 - i * 3) * t - 72e5,
      r = [];
    let c = 0;
    for (const p of n[i % 3]) {
      const d = s[p] + (p === 3 ? Math.floor(i / 3) * 2 : Math.floor(i / 2) * 2.5),
        u = (...h) => {
          ((c += r.length ? 70 + ((i * 17 + r.length * 29) % 80) : 240), r.push([...h, c]));
        };
      (u(p, Math.round((d * 0.5) / 2.5) * 2.5, 10, 1), u(p, d, 8, 0), u(p, d, 8, 0), u(p, d, i % 2 ? 7 : 6, 0));
    }
    o.hist.push({ id: "demo" + i, s: l, e: l + (r[r.length - 1][4] + 150) * 1e3, sets: r });
  }
  (o.hist.sort((i, l) => l.s - i.s),
    (o.demo = !0),
    (o.plans = [
      {
        id: "pdemo1",
        date: q(new Date()),
        name: a("Ноги"),
        items: [
          {
            x: 1,
            s: [
              [60, 12],
              [80, 10],
              [100, 8],
              [110, 5],
            ],
          },
          {
            x: 2,
            s: [
              [55, 12],
              [60, 10],
              [62.5, 10],
            ],
          },
        ],
      },
      {
        id: "pdemo2",
        date: q(dt(new Date(), 2)),
        name: a("Грудь и плечи"),
        items: [
          {
            x: 0,
            s: [
              [40, 12],
              [60, 10],
              [80, 8],
              [92.5, 6],
            ],
          },
          {
            x: 3,
            s: [
              [24, 10],
              [26, 10],
              [26, 10],
            ],
          },
        ],
      },
      {
        id: "pdemo3",
        date: q(dt(new Date(), 1)),
        name: a("Верх тела"),
        who: a("Иван"),
        items: [
          {
            x: 0,
            s: [
              [40, 12],
              [55, 10],
              [65, 8],
              [70, 6],
            ],
          },
          {
            x: 2,
            s: [
              [45, 12],
              [50, 10],
              [50, 10],
              [50, 10],
            ],
          },
          {
            x: 3,
            s: [
              [16, 12],
              [18, 12],
              [18, 10],
            ],
          },
        ],
      },
    ]),
    jt(),
    (o.reps = [
      {
        id: "rdemo",
        at: Date.now() - 864e5,
        c: a("Иван"),
        pid: "",
        n: a("Спина и плечи"),
        d: q(dt(new Date(), -2)),
        m: 64,
        e: [
          [
            a("Тяга верхнего блока"),
            [
              [45, 12],
              [50, 10, 95],
              [52.5, 10, 110],
              [52.5, 8, 125],
            ],
            [
              [45, 12],
              [50, 10],
              [52.5, 10],
              [52.5, 10],
            ],
          ],
          [
            a("Жим гантелей сидя"),
            [
              [16, 12, 180],
              [16, 12, 90],
              [18, 10, 105],
            ],
            [
              [16, 12],
              [18, 12],
              [18, 10],
            ],
          ],
          [
            a("Жим лёжа"),
            [
              [40, 12, 150],
              [55, 10, 100],
              [65, 8, 140],
            ],
            [
              [40, 12],
              [55, 10],
              [65, 8],
              [70, 6],
            ],
          ],
        ],
      },
    ]));
  for (let i = 0; i < 5; i++) {
    const l = i * 2.5,
      r = q(dt(new Date(), -24 + i * 4));
    o.reps.push({
      id: "rdemo" + i,
      at: z(r).getTime() + 5e7,
      c: a("Иван"),
      pid: "",
      n: a("Спина и плечи"),
      d: r,
      m: 58 + i,
      e: [
        [
          a("Тяга верхнего блока"),
          [
            [40, 12],
            [40 + (l / 2.5) * 2.5 - (i > 2 ? 2.5 : 0), 10],
            [40 + l, 10],
            [40 + l, 9],
          ],
        ],
        [
          a("Жим гантелей сидя"),
          [
            [14, 12],
            [14 + (i > 2 ? 2 : 0), 12],
            [14 + (i > 2 ? 2 : 0), 10],
          ],
        ],
        [
          a("Жим лёжа"),
          [
            [40, 12],
            [50, 10],
            [55 + l, 8],
          ],
        ],
      ],
    });
  }
  (o.reps.forEach(An), He(), o.hist.forEach(rs), In());
}
function bp() {
  (o.hist.forEach(t => nt.del("w_" + t.id)),
    (o.hist = []),
    (o.ex = []),
    (o.act = null),
    (o.draft = {}),
    (o.demo = !1),
    (o.sel = null),
    (o.plans = []),
    o.cl && o.cl.some(c => c && c.v) && ((o.cl = o.cl.filter(c => !(c && c.v))), an()),
    jt(),
    o.reps.forEach(t => nt.del("r_" + t.id)),
    (o.reps = []),
    nt.del("ridx"),
    o.mp.me && (Bo(o.mp.me), (o.mp.me = null)),
    o.mp.list.slice().forEach(Bo),
    nt.del("idx"),
    He(),
    It(),
    In(),
    A());
}
function cs() {
  return o.demo && !o._csx
    ? a(
        '<div class="demo"><span>Это примеры тренировок, чтобы было видно, как всё выглядит.</span><button data-a="cleardemo">Очистить</button></div>',
      )
    : "";
}
function xr() {
  const h = o.home === "coach" ? "coach" : "me";
  return (
    '<div class="hswr"><div class="hsw" data-on="' +
    h +
    '"><i class="hswk" aria-hidden="true"></i>' +
    [
      ["me", Q === "en" ? "Me" : "Я"],
      ["coach", Q === "en" ? "Coach" : "Тренер"],
    ]
      .map(([t, e]) => '<button data-a="homeseg" data-x="' + t + '" aria-pressed="' + (h === t) + '">' + e + "</button>")
      .join("") +
    "</div></div>"
  );
}
const HCy = /^[А-ЯІЇЄҐа-яіїєґЁё’'-]{2,}$/;
/* women's names in -ль are not changed: «Ніколь», not «Ніколю» */
const HNl = /^(ніколь|мішель|адель|рашель|рахіль|ізабель|аннабель|естель|етель|жизель|нінель|сесіль|ассоль)$/;
function HVoc(n) {
  if (Q !== "uk" || !HCy.test(n)) return n;
  const l = n.toLowerCase(),
    c = n.slice(0, -1);
  if (HNl.test(l)) return n;
  if (l === "ілля") return c + "е";
  return /ія$/.test(l)
    ? c + "є"
    : /[аеиоуіїєюяь]я$/.test(l)
      ? n
      : /я$/.test(l)
        ? c + "ю"
        : /а$/.test(l)
          ? c + "о"
          : /[йь]$/.test(l)
            ? c + "ю"
            : /[кгх]$/.test(l)
              ? n + "у"
              : /о$/.test(l)
                ? c + "е"
                : /[бвдзлмнпрстфцжчшщ]$/.test(l)
                  ? n + "е"
                  : n;
}
function HHd() {
  const u = Wa(),
    n =
      PrG().nm ||
      String(u.first_name || "")
        .trim()
        .split(/\s+/)[0] ||
      "",
    d = new Date(),
    p = u.photo_url && /^https:\/\//.test(u.photo_url) ? '<img src="' + y(u.photo_url) + '" alt="" onerror="this.remove()">' : "";
  return (
    '<div class="hhd"><span class="hav" aria-hidden="true"><b>' +
    y(n ? us(n) : "M") +
    "</b>" +
    p +
    '</span><div class="hht"><small>' +
    Ee[(d.getDay() + 6) % 7] +
    ", " +
    d.getDate() +
    " " +
    Mn[d.getMonth()] +
    "</small><h1>" +
    (n ? a("Привет, ") + y(HVoc(n)) : a("Привет!")) +
    '</h1></div><button class="hhb' +
    (qn ? " on" : "") +
    '" data-a="help" data-x="t:' +
    di() +
    '" aria-label="' +
    a("Подсказки") +
    '">?</button><button class="hhb" data-a="setopen" aria-label="' +
    a("Настройки и тарифы") +
    '">' +
    Rt.gear +
    "</button></div>"
  );
}
