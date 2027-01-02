/* puts a program (the days of Cc) into the calendar: the one way for the generator (gmake) and the first-entry chat; e = client or null. The caller sorts, saves (jt) and tells the clients */
function GmPut(n, e) {
  const s = "g" + Date.now().toString(36);
  let i = 0,
    l = 0;
  /* a new program replaces the future workouts of earlier programs for the same person (owner 30.11) */ const OLD = o.plans.filter(
    N =>
      N.gen && N.gen !== s && !N.done && N.st !== "done" && N.date >= mt() && (e ? I(N.who, e) : !N.who) && !(o.act && o.act.pid === N.id),
  );
  OLD.length && (o.plans = o.plans.filter(N => !OLD.includes(N)));
  const OLS = OLD.filter(N => N.who && LkA(N).length);
  PDC(e, OLS);
  for (const c of n) {
    if (
      o.plans.some(u => u.date === c.date && (e ? u.who === e : !u.who)) ||
      (!e && c.date <= mt() && o.hist.some(u => q(u.s) === c.date))
    ) {
      l++;
      continue;
    }
    const p = c.items.map(u => {
        let h = o.ex.findIndex(f => f.toLowerCase() === u.name.toLowerCase());
        h < 0 && (o.ex.push(u.name), (h = o.ex.length - 1));
        const m = { x: h, s: u.s };
        return (u.c && (m.c = u.c), u.ss && (m.ss = 1), u.bw && (m.bw = 1), m);
      }),
      d = { id: "p" + Date.now().toString(36) + i, date: c.date, name: c.name, items: p, gen: s };
    (e && (d.who = e), o.plans.push(d), i++);
  }
  return { s, i, l, OLD, OLS };
}
const Oh = {
    gshow() {
      ((o._gok = 1), k("ok"), ae());
      (setTimeout(() => {
        const P = w(".panel"),
          B = w("#sheetBody .gok");
        P && B && P.scrollTo({ top: P.scrollTop + B.getBoundingClientRect().top - P.getBoundingClientRect().top - 12, behavior: "smooth" });
      }, 80),
        tt("✅ " + a("Программа готова")));
    },
    gsendp(t) {
      const i = t.lastIndexOf("|");
      GSP(t.slice(0, i), t.slice(i + 1));
    },
    gdedit() {
      (Pt(),
        (o._gde = 1),
        k("light"),
        ae(),
        setTimeout(() => {
          const x = w("#gw");
          x && (x.scrollIntoView({ block: "center" }), x.focus());
        }, 60));
    },
    wwhy(t) {
      (Pt(), (o._why = o._why === t ? null : t), k("light"), ae());
    },
    genopen() {
      ((o._gde = 0), (o._gok = 0), (o._gdo = null), (o._why = null));
      if (!de("lite")) return $t("lite", a("Свои планы тренировок доступны в тарифе «Лайт» или «Коуч»."), () => {});
      ((o.confirm = null),
        (o._gsec = ""),
        (o._gsoM = {}),
        (o._gcalo = null),
        (o._gcuro = null),
        (o._gsep = 0),
        o.gen && delete o.gen.lock,
        H(on(), "gen"));
    },
    ggoal(t) {
      (Pt(), (o.gen.goal = t), ae());
    },
    gsex(t) {
      (Pt(), (o.gen.sex = t), o.gen.who == null && PrS({ sex: t }, "gen"), ae());
    },
    gact(t) {
      (Pt(), (o.gen.act = +t), (o.gen.steps = ""), ae());
    },
    glvl(t) {
      (Pt(), (o.gen.lvl = +t), ae());
    },
    ghealth(t) {
      Pt();
      const e = o.gen.health;
      ((o.gen.health = e.includes(t) ? e.filter(n => n !== t) : [...e, t]), ae());
    },
    gdays(t) {
      (Pt(), (o.gen.days = +t), (o.gen.wd = wc[+t].slice()), ae());
    },
    gwd(t) {
      (Pt(), (t = +t));
      const e = o.gen.wd;
      ((o.gen.wd = e.includes(t) ? e.filter(n => n !== t) : [...e, t].sort((n, s) => n - s)),
        (o.gen.days = Math.max(1, o.gen.wd.length)),
        ae());
    },
    gweeks(t) {
      (Pt(), (o.gen.weeks = +t), (o.gen[o.gen.mode === "man" ? "wm" : "wa"] = +t), ae());
    },
    gsch(t) {
      Pt();
      const e = o.gen;
      e.sch = t === "cyc" ? "cyc" : "wd";
      e.sch === "wd" && e.mode !== "man" && e.split && e.split !== "my" && Ka(e) && ((e.split = Hc(e)), (e.sa = 1));
      e.sch === "cyc" &&
        e.mode !== "man" &&
        ((e.split = "my"), (e.sa = 0), (Array.isArray(e.custom) && e.custom.length) || (e.custom = qo.map(x => x.slice())));
      (k("light"), ln(), ae());
    },
    ghome(t) {
      (Pt(), (o.gen.home = +t || 0), ae());
    },
    gbar(t) {
      (Pt(), (o.gen.bar = t === "1"), ae());
    },
    gst(t) {
      (Pt(), (o.gen.st = t === "sched" || /^\d{4}-\d{2}-\d{2}$/.test(t || "") ? t : "now"), k("light"), ae());
    },
    gclear() {
      if (o.confirm !== "gclear") {
        ((o.confirm = "gclear"), ae());
        return;
      }
      const t = mt();
      ((o.plans = o.plans.filter(e => !(e.gen && !e.who && e.date >= t))), jt(), (o.confirm = null), k("ok"), ae(), A());
    },
    gcal() {
      (W(), G.calopen());
    },
    gcoachlock() {
      $t("coach", a("Выбор сплита и программы для клиентов доступны в тарифе «Коуч»."), () => {});
    },
    gfor(t) {
      (Pt(), Se() && ((o.gen.who = t === "client" ? o.gen.who || "" : void 0), t !== "client" && delete o.gen.who, ae()));
    },
    gsplit(t) {
      (Pt(), !(!Se() && o.home === "coach") && ((o.gen.split = t || ""), (o.gen.sa = 0), ae()));
    },
    gcmg(t) {
      Pt();
      const [e, n] = t.split(":"),
        s = o.gen.custom && o.gen.custom[+e];
      if (!s || !Cn[n]) return;
      const i = s.indexOf(n);
      (i >= 0 ? s.splice(i, 1) : s.push(n), k("light"), ae());
    },
    gcadd() {
      (Pt(), o.gen.custom || (o.gen.custom = qo.map(t => t.slice())), o.gen.custom.length < 12 && o.gen.custom.push([]), ae());
    },
    gcdel(t) {
      Pt();
      const c = o.gen.custom;
      if (c) {
        const W = c.filter(x => x[0] !== "_r").length,
          d = c[+t];
        d && (d[0] === "_r" || W > 1) && (c.splice(+t, 1), Array.isArray(o.gen.cn) && o.gen.cn.splice(+t, 1));
      }
      ae();
    },
    gcrest() {
      (Pt(),
        o.gen.custom || (o.gen.custom = qo.map(t => t.slice())),
        o.gen.custom.length < 12 && o.gen.custom.push(["_r"]),
        k("light"),
        ae());
    },
    gclient(t) {
      (W(), (o.tab = "train"), (o.home = "coach"));
      try {
        localStorage.setItem("tb_home", "coach");
      } catch {}
      (A(), window.scrollTo(0, 0), t && setTimeout(() => G.clplans(t), 220));
    },
    gmake(x) {
      o._gsnd = x === "send";
      Pt();
      const t = o.gen;
      if (t && t.who == null && !o.bw) {
        const v = Jn(parseFloat(String(t.w || "").replace(",", ".")));
        v >= 30 && v <= 300 && ((o.bw = Math.round(v * 100) / 100), In());
      }
      if ((!Ka(t) && t.wd.length !== t.days) || t.health.includes("preg")) return;
      if ((!Se() && o.home === "coach" && (delete t.who, (t.split = "")), t.split === "my" && (t.custom || []).some(c => !c.length))) {
        const c = w("#sheetBody .myc.bad");
        c && c.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      const e = t.who != null ? CLn(Y(t.who, 30)) : null;
      if (t.who != null && !e) {
        const c = w("#gwho");
        c && (c.focus(), (c.style.borderColor = "var(--danger,#FF5B47)"));
        return;
      }
      const { s, i, l, OLD, OLS } = GmPut(Cc(t), e);
      const r = gl(t);
      if (!e && r.w && r.h && r.a) {
        try {
          const c = JSON.parse(localStorage.getItem("tb_food") || "{}"),
            kp = c.goal === "keep" && c.gk === "recomp" && t.goal === c.gk;
          localStorage.setItem(
            "tb_food",
            JSON.stringify({
              ex: c.ex || [],
              gi: c.gi || [],
              exText: c.exText || "",
              ...(c.pace ? { pace: c.pace } : {}),
              ...(kp ? { goal: "keep", gk: c.gk } : {}),
            }),
          );
        } catch {}
        o._calc = null;
      }
      (He(),
        o.plans.sort((c, p) => (c.date < p.date ? -1 : 1)),
        jt(),
        OLS.length && PDel(OLS, 1),
        JPdel(OLD.filter(N => N.who && !OLS.includes(N))),
        OLD.length &&
          tt(a("Удалено будущих тренировок прошлой программы: ") + OLD.length + (OLS.length ? " (" + a("у клиента тоже") + ")" : "")),
        k("ok"),
        H(
          "<h3>" +
            a("Программа готова") +
            '</h3><p class="muted" style="margin:8px 0 0">' +
            a("Добавлено тренировок: ") +
            i +
            (OLD.length
              ? ". " +
                a("Удалено будущих тренировок прошлой программы: ") +
                OLD.length +
                (OLS.length ? " (" + a("у клиента тоже") + ")" : "")
              : "") +
            (l ? a(". Пропущено дней, где уже был план: ") + l : "") +
            ".</p>" +
            (e
              ? '<p class="muted" style="margin:8px 0 0">' +
                a("Планы для клиента «") +
                y(e) +
                a("» — на главном экране во вкладке «Для тренера». Каждую тренировку можно отправить клиенту ссылкой.") +
                "</p>"
              : r.kcal
                ? '<p class="muted" style="margin:8px 0 0">' + a("Ваши данные уже подставлены в расчёт КБЖУ во вкладке «Питание».") + "</p>"
                : "") +
            (e
              ? '<button class="btn primary wide" style="margin-top:16px" data-a="gcuropen" data-x="' +
                y(e) +
                '">📤 ' +
                a("Отправить клиенту") +
                '</button><button class="btn wide" style="margin-top:8px" data-a="gclient">' +
                a("К планам клиента") +
                "</button>"
              : RmB() + '<button class="btn primary wide" style="margin-top:16px" data-a="gcal">' + a("Открыть календарь") + "</button>") +
            '<button class="btn wide" style="margin-top:8px" data-a="close">' +
            a("Закрыть") +
            "</button>",
          "gendone",
        ),
        A(),
        o._gsnd && e && ((o._gsnd = !1), GSP(e, s)));
    },
  },
  ed = [
    [
      "dairy",
      "Молочное (лактоза)",
      [
        9, 10, 11, 12, 13, 14, 15, 37, 57, 58, 59, 60, 104, 105, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 140, 141,
        146, 144, 151, 210, 211, 218, 232, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 330, 344, 345, 347, 348, 350, 351,
      ],
    ],
    [
      "gluten",
      "Глютен",
      [
        16, 20, 21, 25, 26, 48, 49, 50, 61, 72, 121, 123, 125, 129, 130, 132, 133, 134, 135, 136, 138, 139, 140, 141, 142, 143, 144, 151,
        207, 219, 100, 86, 87, 120, 231, 233, 234, 272, 275, 278, 285, 286, 288, 290, 291, 343, 344, 346, 347, 348, 349, 350,
      ],
    ],
    ["eggs", "Яйца", [7, 8, 102, 103, 140, 141, 205, 139, 151, 233, 234, 267, 268, 341, 346, 348, 349]],
    [
      "fish",
      "Рыба и морепродукты",
      [
        4, 5, 6, 55, 56, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249,
        340, 345, 346,
      ],
    ],
    [
      "red",
      "Красное мясо",
      [2, 3, 54, 74, 75, 76, 77, 82, 85, 86, 87, 88, 89, 143, 149, 150, 226, 227, 228, 229, 230, 234, 236, 337, 344, 347],
    ],
    ["pork", "Свинина", [3, 76, 85, 86, 87, 88, 89, 143, 227, 228, 229, 230]],
    ["nuts", "Орехи", [38, 39, 40, 70, 196, 197, 198, 107, 322, 323, 324, 325]],
    ["sweet", "Сладкое", [41, 45, 69, 72, 73, 117, 139, 209, 210, 211, 212, 213, 217, 216, 120, 291, 320, 331, 333, 334, 336]],
    ["legume", "Бобовые", [42, 43, 171, 172, 173, 174, 175, 176, 164, 44, 250, 251, 252, 279, 307, 308, 309, 310, 311, 339, 342]],
  ],
  nd = [
    [
      "gastr",
      "Гастрит, язва, рефлюкс",
      [
        30, 32, 13, 45, 60, 58, 73, 63, 178, 179, 180, 206, 208, 210, 217, 218, 219, 220, 145, 214, 222, 88, 152, 153, 159, 160, 205, 144,
        216, 86, 87, 74, 76, 227, 228, 229, 230, 238, 245, 255, 296, 297, 298, 299, 300, 315, 331, 332, 335, 341, 342, 343, 344, 349,
      ],
    ],
    [
      "ibs",
      "Вздутие, СРК",
      [
        42, 43, 63, 33, 28, 66, 69, 12, 41, 70, 61, 25, 136, 133, 134, 135, 138, 20, 48, 129, 125, 121, 72, 132, 140, 143, 142, 144, 159,
        160, 154, 155, 166, 170, 164, 171, 172, 173, 174, 175, 181, 182, 183, 184, 185, 187, 190, 193, 194, 195, 198, 104, 105, 116, 211,
        217, 209, 216, 219, 272, 275, 278, 279, 285, 286, 290, 293, 297, 304, 305, 307, 308, 309, 310, 311, 312, 313, 317, 320, 321, 336,
        337, 338, 339, 341, 342, 343, 344, 347, 350, 351, 13, 255, 57, 108,
      ],
    ],
    [
      "panc",
      "Поджелудочная, желчный",
      [
        56, 14, 37, 38, 39, 40, 70, 35, 54, 58, 60, 45, 9, 74, 76, 77, 80, 86, 87, 88, 89, 97, 109, 110, 112, 113, 114, 115, 117, 196, 197,
        198, 199, 200, 202, 204, 205, 210, 211, 213, 214, 145, 222, 144, 143, 150, 151, 219, 220, 226, 227, 228, 229, 230, 231, 232, 234,
        238, 245, 246, 257, 258, 259, 260, 261, 266, 322, 323, 324, 325, 326, 327, 328, 330, 331, 341, 343, 344, 349,
      ],
    ],
    ["const", "Запоры", []],
  ],
  jh = {
    p: [7, 8, 44, 1, 0, 52, 10, 11, 9, 15],
    c: [29, 67, 27, 66, 28, 26, 25, 24, 16, 72],
    f: [38, 39, 40, 35, 70, 36],
    v: [29, 67, 31, 64, 34],
  },
  Ph = {
    p: [0, 52, 1, 5, 53, 55, 2, 8, 44, 10, 11, 7, 6, 4, 56, 3, 15],
    c: [17, 47, 18, 46, 24, 23, 51, 16, 49, 22, 19, 21, 50, 25, 61, 20, 48, 27, 28, 66],
    f: [36, 38, 39, 35, 40, 70, 14, 37],
    v: [31, 34, 65, 62, 64, 33, 32, 63, 29, 67],
  };
function Tl(t) {
  const e = ta();
  return t > e ? null : q(dt(new Date(), t - e));
}
function _l(t) {
  return ((o.eatN = o.eatN || {}), o.eatN[t] || []);
}
function Cl(t) {
  return t === mt() ? o.eat : ((o.eatD = o.eatD || {}), o.eatD[t] || []);
}
function MDt() {
  const f = o.fcal;
  if (f && f.sel && (z(f.sel).getDay() + 6) % 7 === o.mday && f.sel !== mt()) return f.sel < mt() ? f.sel : null;
  return Tl(o.mday);
}
function FUr(n) {
  const u = o._fdu,
    sw = MSu(n);
  return (
    (u && u.n === n && u.w === o.mday && u.d === MDt()
      ? '<div class="cnote fundo"><span style="flex:1">' +
        a("Удалено: ") +
        y(u.v[0]) +
        '</span><button class="btn" data-a="fundo">↩ ' +
        a("Вернуть") +
        "</button></div>"
      : "") +
    (sw
      ? '<div class="cnote fundo"><span style="flex:1">' +
        a("Приём заменён: ") +
        et(bsF(sw.m).k) +
        " → " +
        et(bsF(sw.n).k) +
        " " +
        a("ккал") +
        '</span><button class="btn" data-a="mswu" data-x="' +
        n +
        '">↩ ' +
        (Q === "en" ? "Undo" : a("Вернуть")) +
        "</button></div>"
      : "")
  );
}
function MSfx(d, n, v0) {
  const v = FXg(d);
  v0 ? (v.m[n] = v0) : delete v.m[n];
  const k0 = Object.keys(v.m).length + v.x.length;
  nt.set("fx_" + d, k0 ? JSON.stringify(v) : "");
}
function MSk(n) {
  const e = Vt();
  return e ? e.id + ":" + o.mday + ":" + n : "";
}
function MSu(n) {
  const u = o._mru,
    e = Vt();
  if (!u || !e || u.k !== MSk(n)) return null;
  const m = (e.d[o.mday] || [])[n];
  return m && JSON.stringify(m.i) === JSON.stringify(u.n.i) ? u : null;
}
function VfM(M, j) {
  const f = VF.get(M) || 0,
    m = " · " + a("Б") + " " + pt(j.p) + " · " + a("Ж") + " " + pt(j.f) + " · " + a("У") + " " + pt(j.c);
  return f <= 0
    ? m
    : f >= M[1] - 0.5
      ? ' · <span class="vfree">🥦 ' + a("клетчатка — не входит в КБЖУ") + "</span>"
      : m + '<br><span class="vfree">🥦 ' + at(Math.round(f)) + " " + a("г") + " — " + a("клетчатка — не входит в КБЖУ") + "</span>";
}
function FVd(D, my) {
  const add = [];
  let ex = new Set(),
    bad = () => !1;
  try {
    const K = Kn() || {};
    ((ex = Ol(K)), (bad = MyEx(K)));
  } catch {}
  const sw =
      /овс|вівс|oat|гранол|granola|мюсл|muesl|банан|banana|ябл|apple|ягод|berr|мед|мёд|honey|варен|джем|jam|шоколад|chocolate|сирник|сырник|млин|блин|pancake|протеин|протеїн|protein|йогур|yogurt|твор|кисломол|cottage/i,
    nm = x => String(x[0] || ""),
    rnd = (q, g) => {
      if (q[6] && q[7]) {
        const n = Math.max(0.5, Math.round((g / q[7]) * 2) / 2);
        ((q[6] = n), (q[1] = n * q[7]));
      } else q[1] = Math.max(10, Math.round(g / 10) * 10);
    },
    pool = (() => {
      const L = [];
      if (my)
        MyP().forEach(x => {
          const q = [x.n, 100, x.v[0], x.v[1], x.v[2], x.v[3]];
          x.v[5] && x.v[4] && q.push(1, x.v[4]);
          VgV(q) &&
            L.push(() => {
              const c = q.slice();
              rnd(c, c[7] || 120);
              return c;
            });
        });
      ["Огурец", "Помидор", "Перец болгарский", "Капуста белокочанная", "Брокколи"].forEach(n => {
        const i = pe.findIndex(r => r[0] === n);
        i >= 0 &&
          !ex.has(i) &&
          !bad(pe[i][0]) &&
          L.push(() => {
            const c = ro(i, pe[i][8] ? "1" : 150);
            add.includes(c[0]) || add.push(c[0]);
            return c;
          });
      });
      return L;
    })();
  let KW = !1;
  try {
    const K = Kn() || {};
    KW = (K.gi || []).includes("const") && !ex.has(177) && !bad(pe[177][0]);
  } catch {}
  for (const d of D || []) {
    if (!Array.isArray(d)) continue;
    if (KW && !d.some(m => m && m.i && m.i.some(q => nm(q) === pe[177][hn]))) {
      const ms = d.filter(m => m && m.i && m.i.length);
      if (ms.length) {
        const tg = ms.find(m => m.i.some(q => sw.test(nm(q)))) || ms.slice().sort((x, y) => bs(x).k - bs(y).k)[0],
          kw = ro(177, "2"),
          kk = (kw[1] * kw[2]) / 100,
          cb = d
            .flatMap(m => (m && m.i) || [])
            .filter(q => !VgV(q) && +q[5] >= 15 && +q[2] >= 60)
            .sort((x, y) => y[1] * y[2] - x[1] * x[2])[0];
        cb && rnd(cb, Math.max(cb[6] ? cb[7] : 20, cb[1] - (kk * 100) / cb[2]));
        tg.i.push(kw);
        add.includes(kw[0]) || add.push(kw[0]);
      }
    }
    const it = () => d.flatMap(m => (m && m.i) || []),
      g = f =>
        it()
          .filter(f)
          .reduce((s0, q) => s0 + (+q[1] || 0), 0);
    let v = g(VgV);
    if (v > 500) {
      const k = 500 / v;
      it()
        .filter(VgV)
        .forEach(q => rnd(q, q[1] * k));
    }
    v = g(VgV);
    let need = Math.min(500 - v, Math.max(300 - v, 400 - g(FVg), 0));
    if (need <= 0) continue;
    const sv = d.filter(m => m && m.i && m.i.length && !m.i.some(q => sw.test(nm(q))));
    for (const m of sv) {
      if (need <= 0) break;
      for (const q of m.i.filter(VgV)) {
        if (need <= 0) break;
        const g0 = q[1],
          to = Math.min(250, g0 + need);
        if (to > g0) {
          rnd(q, to);
          need -= q[1] - g0;
        }
      }
    }
    let j = 0;
    for (const m of sv) {
      if (need < 20 || !pool.length) break;
      if (m.i.some(VgV)) continue;
      const q = pool[j++ % pool.length]();
      (m.i.push(q), (need -= q[1]));
    }
  }
  return add;
}
function MyEx(K) {
  K = K || Kn() || {};
  const ex = Ol(K),
    lo = x =>
      String(x || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/\([^)]*\)/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    nm = new Set();
  ex.forEach(i => {
    const q = pe[i];
    q && [0, 1, 2].forEach(j => nm.add(lo(q[j])));
  });
  const tx = String(K.exText || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .split(/[,;\n]+/)
    .map(x => x.trim())
    .filter(x => x.length >= 3);
  return x => {
    const n = lo(x);
    return nm.has(n) || tx.some(r => n.includes(r.slice(0, Math.max(3, r.length - 2))));
  };
}
function MyP(K) {
  K = K || Kn() || {};
  const bad = MyEx(K);
  return (Array.isArray(K.my) ? K.my : []).filter(x => x && x.n && x.v && !bad(x.n));
}
function MyC(it) {
  const nm = x =>
      String(x[0] || "")
        .toLowerCase()
        .replace(/\([^)]*\)/g, " "),
    sw =
      /овс|вівс|oat|гранол|granola|мюсл|muesl|банан|banana|ябл|apple|груш|pear|ягод|berr|полуниц|клубник|чорниц|черник|малин|мед|мёд|honey|варен|джем|jam|шоколад|chocolate|сухофрукт|родзин|изюм|raisin|фінік|финик|date|сироп|syrup/i,
    mf =
      /кур|chicken|індич|индей|turkey|ялович|говяд|beef|свин|pork|баран|lamb|телят|veal|печінк|печен|liver|риб|рыб|fish|лосос|salmon|форел|trout|тріск|треск|cod|тунец|тунець|tuna|скумбр|mackerel|оселед|сельд|herring|хек|hake|минта|pollock|кревет|shrimp|prawn|кальмар|squid/i,
    sv =
      /огір|огур|cucumb|помід|помид|томат|tomato|броко|брокк|broccol|перець|перец|pepper|капуст|cabbage|цибул|лук\b|onion|часник|чеснок|garlic|кабач|цукін|zucchin|шпинат|spinach|салат|lettuce|рукол|arugul|гриб|mushroom|спарж|asparag|квасол|фасол|bean/i,
    dy = /твор|cottage|кисломол|йогур|yogurt|кефір|кефир|kefir|скір|скир|skyr|ряжан|молок|milk/i,
    S = it.some(x => sw.test(nm(x))),
    M = it.filter(x => mf.test(nm(x)));
  if (S && M.length) return !1;
  if (S && it.some(x => sv.test(nm(x)))) return !1;
  if (M.length && it.some(x => dy.test(nm(x)))) return !1;
  if (M.length && it.filter(x => x[3] * 4 > x[2] * 0.32 && x[2] < 500).length > 1 && M.some(x => x[1] < 50)) return !1;
  return !0;
}
function MSm(t, f, skip, T, m0) {
  const K = Kn() || {};
  if (K.mm !== "my") return null;
  const my = MyP(K);
  if (my.length < 3) return { none: 1 };
  const m = t[f];
  T = T || bsF(m);
  if (!(T.k > 0)) return null;
  const n = t.length,
    lo = x =>
      String(x || "")
        .toLowerCase()
        .trim(),
    sig = x =>
      x
        .map(q => lo(q[0]))
        .sort()
        .join("+"),
    cur = [sig(m.i)];
  let hc = 0;
  let W;
  try {
    W = ud(
      { k: T.k * n, p: T.p * n, f: T.f * n, c: T.c * n },
      my.map(x => ({ n: x.n, v: x.v.slice(0, 6) })),
      { n, eq: !0 },
    );
  } catch {
    return null;
  }
  const add = new Set((W._add || []).map(lo)),
    R = [],
    seen = new Set();
  W.forEach(d => {
    const q = d && d[f];
    if (!q || !q.i || !q.i.length) return;
    const g = sig(q.i);
    if (seen.has(g)) return;
    seen.add(g);
    const it = q.i.map(x => x.slice()),
      b = $a(it.map(gnF)),
      dv = z => Math.abs(b[z] - T[z]) <= Math.max(T[z] * 0.2, 4);
    if (Math.abs(b.k - T.k) > T.k * 0.08 || !["p", "f", "c"].every(dv)) return;
    if (!MyC(it)) return;
    if (cur.includes(g)) {
      hc = 1;
      return;
    }
    if (T.p >= 15 && !it.some(x => !VgV(x) && (x[3] * x[1]) / 100 >= T.p * 0.3)) return;
    if (it.some(x => x[1] > (x[2] > 500 ? 40 : 450))) return;
    const ad = it.filter(x => add.has(lo(x[0]))).map(x => x[0]),
      e2 =
        ((b.k - T.k) / T.k) ** 2 * 2 +
        ["p", "f", "c"].reduce((s0, z) => s0 + ((b[z] - T[z]) / Math.max(T[z], 10)) ** 2, 0) +
        ad.length * 0.5;
    R.push({ j: "m" + g, e: e2, i: it, r: s0(it), add: ad });
  });
  R.sort((x, y0) => x.e - y0.e);
  if (!R.length) return { none: 1, only: hc };
  return R.find(x => !skip.includes(x.j)) || Object.assign({ rs: 1 }, R[0]);
}
function MSw(t, f, skip, T, m0) {
  const m = t[f],
    ms = m0 ? [m, m0] : [m];
  T = T || bsF(m);
  if (!(T.k > 0)) return null;
  const L = Q === "uk" ? 1 : Q === "en" ? 2 : 0,
    sl = ({ 2: "bd", 3: "bld", 4: "blsd", 5: "bslsd", 6: "bslsds" }[t.length] || "")[f] || "l",
    ex = Ol(Kn() || {}),
    lo = x =>
      String(x || "")
        .toLowerCase()
        .trim(),
    fi = x => pe.findIndex(p => lo(p[0]) === lo(x) || lo(p[1]) === lo(x) || lo(p[2]) === lo(x)),
    cur = ms.map(q => new Set(q.i.map(x => fi(x[0])).filter(x => x >= 0))),
    cn0 = ms.map(q => new Set(q.i.map(x => lo(x[0])))),
    r0 = x => lo(x).slice(0, 40),
    rs = t
      .concat(ms)
      .map(q => r0(q.r))
      .filter(Boolean),
    cp = x => Math.min(CAPF(x.n), x.r === "v" ? 400 : x.r === "f" ? (x.it[2] > 500 ? 30 : 100) : x.r === "c" && x.it[2] > 300 ? 150 : 400),
    R = [];
  Qo.forEach((D, j) => {
    const ing = D[4],
      main = ing.filter(x => x[2] !== "v");
    if (main.some(x => ex.has(x[0]))) return;
    if (
      String(D[5])
        .split("|")
        .some(x => rs.includes(r0(x)))
    )
      return;
    if (cur.some(c0 => main.filter(x => c0.has(x[0])).length >= Math.max(2, main.length * 0.7))) return;
    const it = ing.filter(x => !ex.has(x[0])).map(([n, g, r]) => ({ it: ro(n, g), r, n })),
      k0 = $a(it.map(x => gnF(x.it))).k || 1,
      sc = Math.min(3, Math.max(0.4, T.k / k0));
    it.forEach(x => {
      (x.r !== "v" && (x.it[1] = Math.min(cp(x), x.it[1] * sc)), (x.b0 = x.it[1]));
    });
    Bl(it, T, cp, !1);
    it.forEach(x => {
      const q = x.it;
      if (q[6] && q[7]) {
        const h = x.r === "v" || (q[7] >= 120 && x.r !== "p");
        ((q[6] = h ? Math.max(0.5, Math.round((q[1] / q[7]) * 2) / 2) : Math.max(1, Math.round(q[1] / q[7]))), (q[1] = q[6] * q[7]));
      } else q[1] = q[2] > 500 ? Math.max(3, Math.round(q[1])) : Math.max(5, Math.round(q[1] / 5) * 5);
    });
    Bl(it, T, cp, !0);
    const sm = x => (x.r === "f" ? x.it[1] < (x.it[2] > 500 ? 3 : 5) : x.it[1] < (x.r === "v" ? 30 : 15) && !(x.it[6] > 0)),
      ki = it.filter(x => !sm(x));
    if (it.some(x => sm(x) && x.r !== "v" && x.n !== 36 && x.n !== 37)) return;
    ki.length < it.length && Bl(ki, T, cp, !0);
    const lw = ki.filter(x => x.r !== "v" && x.r !== "f" && x.it[1] < x.b0 * 0.35).length,
      fin = ki.map(x => x.it);
    if (cn0.some(c0 => fin.every(x => c0.has(lo(x[0]))))) return;
    const b = $a(fin.map(gnF)),
      ok = !lw && Math.abs(b.k - T.k) <= T.k * 0.05 && ["p", "f", "c"].every(z0 => Math.abs(b[z0] - T[z0]) <= Math.max(T[z0] * 0.15, 3)),
      e2 =
        2 * ((b.k - T.k) / T.k) ** 2 +
        ["p", "f", "c"].reduce((s0, z0) => s0 + ((b[z0] - T[z0]) / Math.max(T[z0], 10)) ** 2, 0) +
        (D[3].split(" ").includes(sl) ? 0 : 0.3) +
        lw * 0.3 +
        (it.length - ki.length) * 0.05;
    R.push({
      j,
      e: e2,
      ok,
      i: fin,
      r: String(D[5] || "")
        .split("|")
        [L].slice(0, 160),
    });
  });
  R.sort((x, y0) => x.e - y0.e);
  const A = R.filter(x => x.ok && x.e < 0.35);
  return A.find(x => !skip.includes(x.j)) || null;
}
function FXg(d) {
  o.fx = o.fx || {};
  if (!o.fx[d]) o.fx[d] = { m: {}, x: [] };
  const v = o.fx[d];
  ((v.m = v.m || {}), (v.x = v.x || []));
  return v;
}
function FXon(n) {
  const e = Vt();
  if (!e || e.id !== "me") return null;
  return MDt() || null;
}
function FXm(e, w, d) {
  const i = (e && e.d[w]) || [];
  if (!d || !o.fx || !o.fx[d]) return i;
  const v = FXg(d);
  return i.map((m, f) => (v.m[f] ? Object.assign({}, m, { i: v.m[f] }) : m));
}
function FXv(n) {
  const e = Vt(),
    d = FXon(n);
  if (!d) return ((e && e.d[o.mday][n]) || {}).i;
  const v = FXg(d);
  return n === 99 ? v.x : v.m[n] || (e.d[o.mday][n] || {}).i;
}
function FXa(n) {
  const e = Vt(),
    d = FXon(n);
  if (!d) return { it: (e.d[o.mday][n] || {}).i, c: () => Tn(e, o.mday) };
  if (FXw(d)) return {};
  const v = FXg(d);
  if (n !== 99 && !v.m[n]) {
    const m = e.d[o.mday][n];
    if (!m) return {};
    v.m[n] = JSON.parse(JSON.stringify(m.i));
  }
  return {
    it: n === 99 ? v.x : v.m[n],
    d,
    c: () => {
      const k0 = Object.keys(v.m).length + v.x.length;
      (nt.set("fx_" + d, k0 ? JSON.stringify(v) : ""),
        FXt(d),
        o._fxt !== d && ((o._fxt = d), tt(a("Изменено только на этот день — меню на неделю не меняется."))));
    },
  };
}
function FAk(q, d) {
  return Array.isArray(q) && !!d && q[8] === d && d <= mt();
}
function FAa(m, d) {
  return !!(m && m.i && m.i.length && m.i.every(q => FAk(q, d)));
}
function FAo(m, f, d) {
  return FAa(m, d) && !Cl(d).includes(f) && !_l(d).includes(f);
}
function FEn(E, d) {
  return FLg(d)
    ? Cl(d).length + E.filter((m, f) => FAo(m, f, d)).length
    : d && d <= mt()
      ? E.filter(m => m && m.i && m.i.length).length
      : 0;
}
function FLg(d) {
  const t = o.eatT && o.eatT[d];
  if (!d || d >= mt() || (t && t.v)) return !1;
  let e = o._e2;
  if (!e)
    try {
      e = localStorage.getItem("tb_eat2");
    } catch {}
  if (!(d < (e || mt()))) return !1;
  return !!(Cl(d).length || ((o.eatN && o.eatN[d]) || []).length || (t && t.n > 0));
}
function FEl(E, d, X) {
  const L = [];
  if (FLg(d)) {
    const r = Cl(d);
    E.forEach((m, f) => {
      if (r.includes(f) || FAo(m, f, d)) L.push(m);
      else {
        const k = ((m && m.i) || []).filter(q => FAk(q, d));
        k.length && L.push({ i: k });
      }
    });
  } else if (d && d <= mt())
    E.forEach(m => {
      m && m.i && m.i.length && L.push(m);
    });
  X && X.length && L.push({ i: X });
  return L;
}
function FAh(u, d) {
  return !!u && FXm(u, (z(d).getDay() + 6) % 7, d).some(m => (m.i || []).some(q => FAk(q, d)));
}
function FAd(e) {
  if (!e || e.id !== "me" || e.who != null) return null;
  const f = o.fcal;
  return f && f.sel && (z(f.sel).getDay() + 6) % 7 === o.mday ? f.sel : q(dt(new Date(), o.mday - ta()));
}
function FAm(n, d) {
  const r = n.slice();
  r.length < 8 && ((r[6] = +r[6] || 0), (r[7] = +r[7] || 0));
  r[8] = d;
  return r;
}
function FAu(t, e) {
  try {
    if (!t || t.id !== "me" || !o.mp || o.mp.me !== t || e !== ta()) return;
    FXt(mt());
  } catch (e) {
    ErB(e);
  }
}
function FXt(d) {
  const u = o.mp && o.mp.me;
  if (!u) return;
  const lg = FLg(d),
    E = FXm(u, (z(d).getDay() + 6) % 7, d),
    v = FXg(d),
    L = FEl(E, d, v.x),
    m = (VgD(L), $a(L.map(bs)));
  (u.t && u.t.k && (m.g = { k: +u.t.k || 0, p: +u.t.p || 0, f: +u.t.f || 0, c: +u.t.c || 0 }),
    (m.fv = Math.round(
      L.flatMap(q => q.i || [])
        .filter(FVg)
        .reduce((s0, q) => s0 + (+q[1] || 0), 0),
    )),
    (m.n = FEn(E, d)),
    (m.m = E.length),
    lg || (m.v = 2),
    (o.eatT = o.eatT || {}));
  const J = JSON.stringify(m),
    J0 = o.eatT[d] ? JSON.stringify(o.eatT[d]) : "";
  o.eatT[d] = m;
  J !== J0 && (nt.set("eatt_" + d, J), yh());
}
function FXl(d) {
  o._fxl = o._fxl || {};
  if (o._fxl[d]) return;
  o._fxl[d] = 1; /* 1 = being read, 2 = read */
  nt.get(["eat_" + d, "eatn_" + d, "fx_" + d, "eatt_" + d])
    .then(r => {
      const t0 = zt(r["eatt_" + d], null);
      t0 && ((o.eatT = o.eatT || {}), d in o.eatT || (o.eatT[d] = t0));
      const x = zt(r["eat_" + d], null);
      Array.isArray(x) && ((o.eatD = o.eatD || {}), (o.eatD[d] = x));
      const y0 = zt(r["eatn_" + d], null);
      Array.isArray(y0) && ((o.eatN = o.eatN || {}), (o.eatN[d] = y0));
      const c = zt(r["fx_" + d], null);
      c && typeof c == "object" && ((o.fx = o.fx || {}), (o.fx[d] = c));
      o._fxl[d] = 2;
      o.tab === "food" && A();
    })
    .catch(e => {
      if (o._fxl[d] === 2) return ErB(e); /* read, the error is in the drawing */
      /* 23.12: a failed read counted as «this day has no changes»: the next edit of the day replaced the saved ones. Now it is read again and the day is not edited before that (FXw) */
      delete o._fxl[d];
      setTimeout(() => o.tab === "food" && MDt() === d && FXl(d), 4e3);
    });
}
/* true = the changes of this past day are not read from the cloud yet: no edits, or they would replace the saved ones */
function FXw(d) {
  if (!d || d >= mt() || (o._fxl && o._fxl[d] === 2)) return !1;
  FXl(d);
  tt(a("Загружаем…"));
  return !0;
}
function Fh(t, e, n, s) {
  const i = MDt();
  if (!(t.who == null && i && e.length)) return "";
  e = FXm(t, o.mday, i);
  const l = Cl(i),
    r = i === mt(),
    X = FXg(i).x,
    c = (() => {
      const L = FEl(e, i, X);
      return (VgD(L), $a(L.map(bs)));
    })(),
    p = { k: (s && +s.k) || n.k, p: (s && +s.p) || n.p, f: (s && +s.f) || n.f, c: (s && +s.c) || n.c },
    d = (m, f, b, v, x) => {
      const M = b ? Math.min(100, Math.round((100 * f) / b)) : 0,
        _ = b - f;
      return (
        '<div class="etc"><small>' +
        m +
        '</small><b class="num">' +
        x(f) +
        "</b><span>/ " +
        x(b) +
        (v ? " " + v : "") +
        '</span><div class="mbar"><i style="width:' +
        M +
        '%"></i></div>' +
        (_ > b * 0.02 ? '<em class="left">' : "<em>") +
        (_ > b * 0.02 ? a("ещё ") + x(_) : _ < -b * 0.05 ? "+" + x(-_) + " " + a("сверх") : "✓") +
        "</em></div>"
      );
    },
    u = FEn(e, i),
    h = e.filter(m => m.i.length).length;
  const MK = ea(e).k,
    MD = p.k ? Math.round((100 * (MK - p.k)) / p.k) : 0;
  if (FNW())
    return FBx(
      a("Съедено"),
      c,
      p,
      '<span class="fbn' + (h && u >= h ? " ok" : "") + '">' + (h && u >= h ? "✓ " : "") + u + " / " + h + "</span>",
      MK > 0 && p.k && Math.abs(MD) > 10
        ? a("Меню на день") + ": <b>" + et(MK) + "</b> / " + et(p.k) + " " + a("ккал") + " (" + (MD > 0 ? "+" : "−") + Math.abs(MD) + "%)"
        : "",
    );
  return (
    '<div class="eatbox"><div class="eath"><b>🍽 ' +
    (r ? a("Съедено сегодня") : a("Съедено · ") + E(i)) +
    '</b><span><b class="eatn">' +
    u +
    "</b> / " +
    h +
    " " +
    a("приёмов") +
    "</span></div>" +
    (MK > 0 && p.k
      ? '<div class="eatm' +
        (Math.abs(MD) > 10 ? " off" : "") +
        '">' +
        a("Меню на день") +
        ": <b>" +
        et(MK) +
        "</b> / " +
        et(p.k) +
        " " +
        a("ккал") +
        (Math.abs(MD) > 10 ? " (" + (MD > 0 ? "+" : "−") + Math.abs(MD) + "%)" : " ✓") +
        "</div>"
      : "") +
    '<div class="etg">' +
    d(a("ккал"), c.k, p.k, "", et) +
    d(a("белки"), c.p, p.p, a("г"), pt) +
    d(a("жиры"), c.f, p.f, a("г"), pt) +
    d(a("углеводы"), c.c, p.c, a("г"), pt) +
    "</div>" +
    (No(t) ? '<button class="sadd fxadd" data-a="fadd" data-x="99">+ ' + a("Добавить съеденное вне меню") + "</button>" : "") +
    "</div>"
  );
}
function FBc(v, n) {
  return n > 0 ? (v / n > 1.1 ? " over" : v / n < 0.9 ? " under" : "") : "";
}
function FBw(v, n) {
  return n > 0 ? Math.min(100, Math.round((100 * v) / n)) : 0;
}
function FBx(L, c, p, R, W) {
  return (
    '<div class="fbx"><div class="fbt"><div><small>' +
    L +
    '</small><b class="fbk">' +
    et(c.k) +
    "</b>" +
    (p.k ? "<span>/ " + et(p.k) + " " + a("ккал") + "</span>" : "<span>" + a("ккал") + "</span>") +
    "</div>" +
    R +
    '</div><div class="fbb' +
    FBc(c.k, p.k) +
    '"><i style="width:' +
    FBw(c.k, p.k) +
    '%"></i></div><div class="fbm">' +
    [
      [a("белки"), c.p, p.p],
      [a("жиры"), c.f, p.f],
      [a("углеводы"), c.c, p.c],
    ]
      .map(
        ([l, v, n]) =>
          "<div><small>" +
          l +
          "</small><b>" +
          pt(v || 0) +
          (n ? "<span> / " + pt(n) + "</span>" : "") +
          '</b><div class="fbb' +
          FBc(v, n) +
          '"><i style="width:' +
          FBw(v, n) +
          '%"></i></div></div>',
      )
      .join("") +
    "</div>" +
    (W ? '<p class="fbw">' + W + "</p>" : "") +
    "</div>"
  );
}
function FWk(e) {
  FCin();
  const t = o.fcal,
    s = mt(),
    T = z(s),
    w0 = dt(T, -((T.getDay() + 6) % 7)),
    wa = q(w0),
    wb = q(dt(w0, 6)),
    sd = t.sel && (z(t.sel).getDay() + 6) % 7 === o.mday ? t.sel : q(dt(w0, o.mday)),
    S = z(sd),
    W0 = dt(S, -((S.getDay() + 6) % 7)),
    g = e.t || null;
  let h = '<div class="fwk">';
  for (let m = 0; m < 7; m++) {
    const f = dt(W0, m),
      b = q(f),
      x = o.eatT && o.eatT[b],
      M = (x && x.g) || g,
      cw = b >= wa && b <= wb,
      pk = !(x && x.k > 0) && cw && b >= s ? ea(e.d[m] || []).k : 0;
    h +=
      '<button class="fwd' +
      (b === s ? " today" : "") +
      (b === sd ? " sel" : "") +
      Su(x, M) +
      (pk ? " pl" : "") +
      '" data-a="mcd" data-x="' +
      b +
      '" aria-pressed="' +
      (b === sd) +
      '"' +
      (b > s && !cw ? " disabled" : "") +
      "><small>" +
      le[m] +
      "</small><b>" +
      f.getDate() +
      "</b><em>" +
      (x && x.k > 0 ? et(x.k) : pk ? et(pk) : "—") +
      "</em></button>";
  }
  return h + "</div>";
}
function Rh(t) {
  const e = new Map();
  for (const l of t || [])
    for (const r of l.i || []) {
      const c = String(r[0] || "").trim();
      if (!c) continue;
      const p = c.toLowerCase(),
        d = e.get(p) || { n: c, g: 0, pc: 0, pw: 0, k: 0 };
      ((d.g += +r[1] || 0),
        r[6] && ((d.pc += +r[6] || 0), (d.pw = +r[7] || d.pw)),
        (d.k += ((+r[1] || 0) * (+r[2] || 0)) / 100),
        e.set(p, d));
    }
  if (!e.size) return "";
  const n = [...e.values()].sort((l, r) => r.g - l.g),
    s = n.reduce((l, r) => l + r.g, 0),
    T = ea(t);
  return (
    '<details class="dshop"' +
    ((() => {
      try {
        return localStorage.getItem("tb_shop") === "1";
      } catch {
        return !0;
      }
    })()
      ? " open"
      : "") +
    ` ontoggle="try{localStorage.setItem('tb_shop',this.open?'1':'0')}catch(e){}"><summary><b>🛒 ` +
    a("Продукты на день") +
    "</b><span>" +
    n.length +
    " " +
    a("прод.") +
    " · " +
    at(Math.round(s)) +
    " " +
    a("г") +
    "</span></summary><ul>" +
    n
      .map(
        l =>
          "<li><span>" +
          y(l.n) +
          "</span><b>" +
          (l.pc ? pt(Math.round(l.pc * 2) / 2) + " " + a("шт") + " · " : "") +
          at(Math.round(l.g)) +
          " " +
          a("г") +
          "</b></li>",
      )
      .join("") +
    '<li class="dtot"><span>' +
    a("Итого по списку") +
    "<small>" +
    a("Б") +
    " " +
    pt(T.p) +
    " · " +
    a("Ж") +
    " " +
    pt(T.f) +
    " · " +
    a("У") +
    " " +
    pt(T.c) +
    " " +
    a("г") +
    "</small></span><b>" +
    et(T.k) +
    " " +
    a("ккал") +
    "</b></li></ul><small>" +
    a("Сколько каждого продукта нужно на этот день по меню. Крупы и макароны — в сухом виде, как в меню.") +
    "</small></details>"
  );
}
function Dh(t) {
  let e = {};
  try {
    e = Kn() || {};
  } catch {}
  const n = At(e.w, 30, 300) || (t && t.who == null && +o.bw) || 0,
    s = r => at(Math.round(r * 10) / 10) + " " + a("л");
  if (!n)
    return (
      '<div class="water"><span>💧</span><div><b>' +
      a("Вода на сутки") +
      ": 1,5–2,5 " +
      a("л") +
      "</b><small>" +
      a("Укажите вес в «Цели» — посчитаем точно под вас.") +
      "</small></div></div>"
    );
  const i = (n * (e.goal === "dry" ? (e.sex === "f" ? 33 : 37) : e.sex === "f" ? 31 : 35)) / 1e3 + [0, 0.15, 0.3, 0.45][xc(e) || 0],
    l = +e.tr || 0;
  return (
    '<div class="water"><span>💧</span><div><b>' +
    a("Вода на сутки") +
    ": ~" +
    s(i) +
    "</b><small>" +
    (l ? a("В дни тренировок") + " ~" + s(i + 0.5) + ". " : "") +
    a("Чай, кофе и супы тоже считаются. В жару пейте больше.") +
    "</small></div></div>"
  );
}
function SwM(t) {
  const r =
    /(мёд|(^|[^а-яёіїєґ])мед([^а-яёіїєґ]|$)|ягод|ягід|berr|банан|banan|гранол|granol|джем|варень|варення|\bjam|honey|сироп|syrup|шоколад|chocolate|какао|cocoa|кисель|сырник|сирник|syrnik|блин|млин|pancake|оладь|фрукт|fruit)/i;
  return r.test(String((t && t.n) || "")) || ((t && t.i) || []).some(i => r.test(String((i && i[0]) || "")));
}
function MrOk(m) {
  const r = String((m && m.r) || "").trim();
  if (!r) return !1;
  const d = Qo.find(q =>
    String(q[5] || "")
      .split("|")
      .some(x => x.slice(0, 160).trim() === r),
  );
  if (!d) return !0;
  const N = new Set();
  d[4].forEach(([x]) => {
    const h = pe[x];
    h && [0, 1, 2].forEach(b => N.add(String(h[b]).trim().toLowerCase()));
  });
  const it = (m.i || []).map(i =>
      String((i && i[0]) || "")
        .trim()
        .toLowerCase(),
    ),
    k = it.filter(n => N.has(n)).length;
  return k > 0 && k * 2 >= Math.min(d[4].length, it.length);
}
function StvM(t, m, h) {
  if (!SwM(m) || h.has("stv")) return "";
  h.add("stv");
  let w = 0;
  try {
    w = At((Kn() || {}).w, 30, 300) || (t && t.who == null && +o.bw) || 0;
  } catch {}
  return (
    '<p class="mhow stv">🍃 ' +
    a("Можно подсластить стевией по вкусу — не больше 4 мг стевиола на кг веса в сутки") +
    (w ? " (" + a("вам ≈") + " " + Math.round(4 * w) + " " + a("мг") + ")" : "") +
    ". " +
    a("Содержание стевиола смотрите на упаковке.") +
    "</p>"
  );
}
function Ll(t) {
  const e = {};
  if (!t) return e;
  const n = s => e[s] != null && e[s] !== "";
  try {
    const s = rt && Object.keys(rt).find(l => I(l, t)),
      i = s ? rt[s] : null;
    if (Array.isArray(i))
      for (const [l, r] of [
        ["h", "hgt"],
        ["age", "age"],
        ["w", "bw"],
      ]) {
        const c = i.filter(p => p[aa(r)] > 0).pop();
        c && (e[l] = String(c[aa(r)]));
      }
  } catch {}
  try {
    const s = me(t);
    s && Array.isArray(s.bw) && s.bw.length && !n("w") && (e.w = String(s.bw[s.bw.length - 1][1]));
  } catch {}
  try {
    const s = JSON.parse(localStorage.getItem("tb_msexc") || "{}"),
      i = Object.keys(s).find(l => I(l, t));
    i && (e.sex = s[i]);
  } catch {}
  try {
    for (const s of ((o.mp && o.mp.list) || []).filter(i => I(i.who, t))) {
      const i = JSON.parse(localStorage.getItem("tb_food_" + s.id) || "{}");
      for (const l of ["sex", "age", "h", "w", "act", "steps", "goal", "tr"]) !n(l) && i[l] != null && i[l] !== "" && (e[l] = i[l]);
    }
  } catch {}
  return e;
}
function Kn() {
  const t = Vt(),
    e = !!(t && t.who != null),
    n = e ? "tb_food_" + t.id : "tb_food";
  if (o._calc && o._calc.v === 2 && o._calc._key === n && (!e || o._calc._who === t.who)) return o._calc;
  o._calc && (o._calc._key !== n || (e && o._calc._who !== t.who)) && (o._calc = null);
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem(n) || "{}");
  } catch {}
  let i = {};
  if (!e)
    try {
      i = JSON.parse(localStorage.getItem("tb_gen") || "{}");
    } catch {}
  const l = o._calc || {},
    r = { mass: "mass", loss: "loss", dry: "dry", recomp: "recomp" },
    c = { cut: "loss", gain: "mass", keep: "keep" },
    p = !!(i.w || i.age || i.h),
    d = i.days ? +i.days + (i.goal === "loss" ? 2 : i.goal === "dry" ? Math.min(2, 7 - +i.days) : i.goal === "recomp" ? 1 : 0) : null,
    u = (() => {
      const m = Date.now() - 24192e5;
      return Math.round(
        e ? o.reps.filter(f => I(Qt(f), t.who) && z(f.d).getTime() >= m).length / 4 : o.hist.filter(f => f.s >= m).length / 4,
      );
    })(),
    h = e && rt && Array.isArray(rt[t.who]) ? (rt[t.who].filter(m => m[aa("bw")] > 0).pop() || [])[aa("bw")] : 0;
  return (
    (o._calc = Object.assign(
      {
        v: 2,
        sex: "m",
        age: "",
        h: "",
        w: !e && o.bw ? String(Math.round(o.bw)) : h ? String(h) : "",
        act: 1,
        tr: 0,
        goal: "keep",
        gi: [],
        ex: [],
        exText: "",
      },
      p
        ? {
            sex: i.sex || "m",
            age: i.age || "",
            h: i.h || "",
            w: i.w || "",
            act: i.act != null ? +i.act : 1,
            steps: i.steps || "",
            int: i.lvl != null ? +i.lvl : "",
            goal: r[i.goal] || "keep",
            tr: d != null ? Math.min(6, d) : Math.min(6, u),
          }
        : {
            tr:
              Math.min(6, u) ||
              Math.min(
                6,
                o.plans.filter(m => (e ? I(m.who, t.who) : m.who == null) && m.date >= q(new Date()) && m.date < q(dt(new Date(), 7)))
                  .length,
              ) ||
              0,
          },
      l.age ? { sex: l.sex, age: l.age, h: l.h, w: l.w, goal: c[l.goal] || r[l.goal] || "keep" } : {},
      e ? Ll(t.who) : {},
      Object.fromEntries(Object.entries(s).filter(([m, f]) => f !== "" && f != null)),
      { res: "" },
    )),
    (o._calc.fromGen = p),
    (o._calc._key = n),
    (o._calc._who = e ? t.who : null),
    (o._calc.fromCl = e && Object.keys(Ll(t.who)).length > 0),
    o._calc
  );
}
function Ue() {
  const t = o._calc;
  /* another food goal chosen by hand: the link with the program goal is over */
  t && t.goal !== "keep" && delete t.gk;
  if (t)
    try {
      localStorage.setItem(
        t._key || "tb_food",
        JSON.stringify({
          sex: t.sex,
          age: t.age,
          h: t.h,
          w: t.w,
          act: t.act,
          steps: t.steps || "",
          int: t.int != null ? t.int : "",
          tr: t.tr,
          goal: t.goal,
          gi: t.gi,
          ex: t.ex,
          exText: t.exText,
          mm: t.mm || "db",
          my: t.my || [],
          mn: t.mn || 4,
          eq: t.eq !== !1,
          fm: t.fm || "auto",
          ...(PcL.includes(+t.pace) ? { pace: +t.pace } : {}),
          ...(t.gk ? { gk: t.gk } : {}),
        }),
      );
    } catch {}
}
function Bh() {
  /* the data changed outside this sheet (weight, generator): the old result is not shown */
  CalO(Kn()) && ((o._calc.res = ""), (o._calc.warn = ""));
  const t = Kn(),
    e = (s, i, l, r) =>
      '<div class="seg" style="grid-template-columns:repeat(' +
      (r || l.length) +
      ',1fr)">' +
      l
        .map(
          ([c, p]) =>
            '<button data-a="' + s + '" data-x="' + c + '" aria-pressed="' + (String(i) === String(c)) + '"><b>' + p + "</b></button>",
        )
        .join("") +
      "</div>",
    n = (s, i, l) =>
      '<label><span class="flabel">' +
      i +
      '</span><input class="field" id="' +
      s +
      '" inputmode="decimal" value="' +
      y(l || "") +
      '"></label>';
  return (
    '<div class="pct" style="margin:10px 0 14px"><b>' +
    a("Рассчитать норму КБЖУ") +
    "</b>" +
    (t.fromGen
      ? '<span class="muted" style="font-size:13px">' +
        a("Данные взяты из вашей программы тренировок — проверьте и при необходимости измените.") +
        "</span>"
      : "") +
    (t.fromCl
      ? '<span class="muted" style="font-size:13px">👤 ' +
        a("Данные клиента подтянуты из его замеров и прошлых расчётов — проверьте и при необходимости измените.") +
        "</span>"
      : "") +
    e("csex", t.sex, [
      ["m", a("Мужчина")],
      ["f", a("Женщина")],
    ]) +
    '<div class="fform" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
    n("cage", a("Возраст"), t.age) +
    n("chgt", a("Рост, см"), t.h) +
    n("cwt", a("Вес, кг"), t.w) +
    '</div><span class="glbl" style="margin-top:4px">' +
    a("Активность = шаги за день") +
    "</span>" +
    kc("csteps", t, 1) +
    pl(t) +
    '<span class="glbl" style="margin-top:4px">' +
    a("Силовых тренировок в неделю") +
    "</span>" +
    e("ctr", +t.tr === 1 ? 2 : t.tr, [
      [0, "0"],
      [2, "1–2"],
      [3, "3"],
      [4, "4"],
      [5, "5"],
      [6, "6+"],
    ]) +
    '<label><span class="flabel">' +
    a("Кардио, часов в неделю") +
    '</span><input class="field" id="cch" inputmode="decimal" value="' +
    y(t.ch || "") +
    '" placeholder="' +
    a("например, 1,5") +
    '"></label><span class="muted" style="font-size:12.5px;line-height:1.4">' +
    a("Бег, велосипед, дорожка, плавание — всего за неделю. Силовые сюда не входят.") +
    "</span>" +
    (() => {
      if (o.home === "coach") return "";
      const s = ul();
      return s.n >= 3
        ? '<span class="muted" style="font-size:12.5px;line-height:1.4">📊 ' +
            a("По вашей истории за 4 недели: ") +
            TrN(s.n) +
            " (" +
            at(s.perWk) +
            " " +
            a("в неделю") +
            "), " +
            a("в среднем ") +
            s.min +
            " " +
            a("мин") +
            "</span>"
        : "";
    })() +
    '<span class="muted" style="font-size:12.5px;line-height:1.45">🔥 ' +
    a(
      "Сколько калорий сожжено за тренировку, определяется после её окончания — по длительности, весу тела и интенсивности. Берём тренировки, завершённые за последнюю неделю. Чтобы расчёт был точным, нужно знать расход калорий за всю неделю тренировок и на каждой тренировке — для этого все запланированные тренировки недели должны быть завершены кнопкой «Завершить».",
    ) +
    (() => {
      const s = Mc(t._who, At(t.w, 30, 300));
      return s.kn
        ? '<br><b style="color:var(--fg)">' +
            a("За последнюю неделю: ") +
            TrN(s.kn) +
            " · ~" +
            et(s.total) +
            a(" ккал") +
            " · ~" +
            et(s.per) +
            a(" ккал за тренировку") +
            "</b>" +
            (s.missed ? '<br><span style="color:#F2B233">⚠️ ' + a("Пропущено запланированных: ") + s.missed + "</span>" : " ✓")
        : '<br><span style="color:#F2B233">' +
            (s.n
              ? a("За последнюю неделю: ") + TrN(s.n) + " — " + a("укажите вес, чтобы посчитать калории.")
              : a("За последнюю неделю нет завершённых тренировок.")) +
            "</span>";
    })() +
    '</span><span class="glbl" style="margin-top:4px">' +
    a("Интенсивность тренировок") +
    "</span>" +
    e("cint", t.int != null && t.int !== "" ? t.int : hl(), [
      [0, a("Лёгкая")],
      [1, a("Средняя")],
      [2, a("Высокая")],
    ]) +
    '<span class="muted" style="font-size:12.5px;line-height:1.4">' +
    [
      a("Техника, памп, длинный отдых, лёгкое кардио."),
      a("Обычные рабочие подходы, отдых 1–2 мин."),
      a("Тяжёлые базовые, суперсеты, мало отдыха, интервалы."),
    ][t.int != null && t.int !== "" ? +t.int : hl()] +
    '</span><span class="glbl" style="margin-top:4px">' +
    a("Цель") +
    "</span>" +
    e(
      "cgoal",
      t.goal,
      [
        ["loss", a("Похудение")],
        ["dry", a("Сушка")],
        ["recomp", a("Рекомпозиция")],
        ["keep", a("Поддержание")],
        ["mass", a("Набор")],
      ],
      2,
    ) +
    (t._who == null && t.goal === "loss" ? '<div id="cpace">' + PcB(t) + "</div>" : "") +
    '<button class="btn wide" data-a="mpcalc">' +
    a("Рассчитать") +
    '</button><div class="pct-msg" id="cres" style="white-space:pre-line;line-height:1.55;' +
    (t.res ? "" : "display:none") +
    '">' +
    (t.res || "") +
    '</div><div id="cwarn">' +
    (t.warn || "") +
    "</div></div>"
  );
}
function Ke() {
  const t = o._calc;
  if (!t) return;
  const e = n => {
      const s = w(n);
      return s ? s.value.trim() : null;
    },
    P0 = { age: t.age, h: t.h, w: t.w };
  for (const [n, s] of [
    ["age", "#cage"],
    ["h", "#chgt"],
    ["w", "#cwt"],
    ["exText", "#cexx"],
    ["steps", "#csteps"],
    ["ch", "#cch"],
  ]) {
    const i = e(s);
    i != null && (t[n] = i);
  }
  Ue();
  if (!t._who && (t._key || "tb_food") === "tb_food") {
    const ch = {};
    for (const k in P0) String(t[k] ?? "") !== String(P0[k] ?? "") && (ch[k] = t[k]);
    Object.keys(ch).length && PrS(ch, "calc");
  }
}
const ad = { loss: [0.5, 1], dry: [0.5, 1], recomp: [0, 0.25], keep: [0, 0.25], mass: [0.25, 0.35] };
/* the fat-loss pace picked in the first-entry chat or in «Рассчитать КБЖУ» (tb_food.pace = 10 | 15 | 20, % below the expenditure); no field → the old formula, to the kilocalorie */
const PcL = [10, 15, 20],
  PcS0 = t => (t && t.goal === "loss" && t._who == null && PcL.includes(+t.pace) ? +t.pace : 0),
  /* no pace: under 18 → "age", BMI < 18.5 (WHO, adults) → "bmi" */
  PcNo = (age, h, kg) => (+age < 18 ? "age" : +kg / (+h / 100) ** 2 < 18.5 ? "bmi" : ""),
  /* paces whose norm is not below the basal metabolic rate (e = Sc) */
  PcA = e => (e ? PcL.filter(p => Math.round((e.tdee * (1 - p / 100)) / 10) * 10 >= Math.round(e.bmr)) : []),
  /* the pace that really works: the saved one, or the nearest lower one while the saved one is not available; 0 = the old formula */
  PcV = (t, e) => (e && PcS0(t) && !PcNo(e.a, e.h, e.w) ? Math.max(0, ...PcA(e).filter(p => p <= PcS0(t))) : 0),
  /* the percent for the texts (x = Ih): the real deficit when the norm did not come down to the pace */
  PcPr = x => {
    const r = x.pc ? Math.round((1 - x.k / x.tdee) * 100) : 0;
    return Math.abs(r - x.pc) <= 1 ? x.pc : r;
  },
  /* kilograms a week from the real deficit (7700 kcal per kg) */
  PcK = e => Math.max(0.1, ((e.tdee - e.k) * 7) / 7700),
  /* kilograms (pounds) a week: one rounding for od() and the first-entry chat */
  PcR = c => at(Math.round(BwR(c) * 10) / 10);
/* the chat: why fat loss is not offered, [text, small line] */
const PcNt = n =>
    n === "age"
      ? [
          LT([
            "Похудение не предлагаю: до 18 лет тело ещё растёт. Если хотите снизить вес — обсудите это с врачом.",
            "Схуднення не пропоную: до 18 років тіло ще росте. Якщо хочете знизити вагу — порадьтеся з лікарем.",
            "I don’t offer fat loss: under 18 the body is still growing. If you want to lose weight, talk to a doctor.",
          ]),
          "",
        ]
      : [
          LT([
            "Похудение не предлагаю: ваш вес и так ниже нормы для вашего роста. Если хотите снизить вес — обсудите это с врачом.",
            "Схуднення не пропоную: ваша вага й так нижча за норму для вашого зросту. Якщо хочете знизити вагу — порадьтеся з лікарем.",
            "I don’t offer fat loss: your weight is already below normal for your height. If you want to lose weight, talk to a doctor.",
          ]),
          LT(["ИМТ ниже 18,5 (ВОЗ).", "ІМТ нижче 18,5 (ВООЗ).", "BMI below 18.5 (WHO)."]),
        ],
  /* the calculator, where the goal «Похудение» stays: why there is no pace */
  PcNg = n => [
    LT(["Темп не предлагаю: ", "Темп не пропоную: ", "I don’t offer a pace: "]) +
      (n === "age"
        ? LT(["до 18 лет тело ещё растёт.", "до 18 років тіло ще росте.", "under 18 the body is still growing."])
        : LT([
            "ваш вес уже ниже нормы для вашего роста.",
            "ваша вага вже нижча за норму для вашого зросту.",
            "your weight is already below normal for your height.",
          ])) +
      LT([
        " Лучше выберите «Поддержание» или «Набор». Если хотите снизить вес — обсудите это с врачом.",
        " Краще оберіть «Підтримка» або «Набір». Якщо хочете знизити вагу — порадьтеся з лікарем.",
        " “Maintain” or “Gain” is a better choice. If you want to lose weight, talk to a doctor.",
      ]),
    PcNt(n)[1],
  ],
  PcHl = () =>
    LT([
      "Не быстрее 1 % веса в неделю — так мышцы сохраняются (Helms 2014).",
      "Не швидше 1 % ваги на тиждень — так м’язи зберігаються (Helms 2014).",
      "No faster than 1 % of body weight a week — that keeps muscle (Helms 2014).",
    ]),
  Pc20 = () =>
    LT([
      "20 % не предлагаю: норма была бы ниже базового обмена.",
      "20 % не пропоную: норма була б нижча за базовий обмін.",
      "I don’t offer 20 %: the target would be below your basal rate.",
    ]);
/* the warning in the result (e = Sc): no pace at all (also when none is saved), or the saved one does not work and what is taken instead */
function PcW(t, e) {
  if (!e || t._who != null || t.goal !== "loss") return "";
  const r = PcS0(t),
    c = PcV(t, e),
    n = PcNo(e.a, e.h, e.w);
  return n
    ? PcNg(n).filter(Boolean).join(" ")
    : c === r
      ? ""
      : LT([
          "Темп {a} % сейчас не подходит: норма была бы ниже базового обмена. Взят ближайший — {b} %.",
          "Темп {a} % зараз не підходить: норма була б нижча за базовий обмін. Узято найближчий — {b} %.",
          "A {a} % pace doesn’t fit now: the target would be below your basal rate. The nearest one is used: {b} %.",
        ])
          .replace("{a}", r)
          .replace("{b}", c);
}
/* the choice of the pace under «Похудение», only the person's own calculation. A half-typed number is «not known yet»: all paces without kcal */
function PcB(t) {
  const R = (v, x, y) => {
      const n = parseFloat(String(v ?? "").replace(",", "."));
      return n >= x && n <= y;
    },
    e = R(t.age, 10, 100) && R(t.h, 100, 250) && R(t.w, 30, 300) ? Sc(t) : null,
    no = e && PcNo(e.a, e.h, e.w),
    cap = '<span class="glbl">' + LT(["Темп похудения", "Темп схуднення", "Weight-loss pace"]) + "</span>";
  if (no) {
    const n = PcNg(no);
    return cap + '<p class="cpn" role="status">' + n[0] + (n[1] ? "<small>" + n[1] + "</small>" : "") + "</p>";
  }
  const f = e && ks(t.steps) ? e : null,
    L = f ? PcA(f) : PcL,
    c = f ? PcV(t, f) : PcS0(t),
    T = ObPt(),
    nt = f ? PcW(t, f) : "",
    row = (v, b, s) =>
      '<button data-a="cpace" data-x="' +
      v +
      '" aria-pressed="' +
      (c === v) +
      '"><b>' +
      b +
      "</b><small>" +
      (typeof s == "function" ? s(f && Ih(Object.assign({}, t, { pace: v }))) : s) +
      "</small>" +
      (f
        ? '<span class="cpk"><b>' +
          et(Ih(Object.assign({}, t, { pace: v })).k) +
          LT([" ккал", " ккал", " kcal"]) +
          "</b>" +
          LT([" в день", " на день", " a day"]) +
          "</span>"
        : "") +
      "</button>";
  return (
    cap +
    '<div class="seg cpc">' +
    row(
      0,
      LT(["Million подберёт сам", "Million підбере сам", "Million picks it"]),
      /* the percent = the real deficit, also when the target stopped at the basal rate */
      x =>
        LT([
          "Сопровождает вас до результата: вес снижается — дефицит калорий становится легче.",
          "Супроводжує вас до результату: вага меншає — дефіцит калорій стає легшим.",
          "Stays with you to the finish: as your weight drops, the calorie deficit gets lighter.",
        ]) +
        (x
          ? LT([" Сейчас он ≈ ", " Зараз він ≈ ", " It’s ≈ "]) + Math.round((1 - x.k / x.tdee) * 100) + LT([" %.", " %.", " % now."])
          : ""),
    ) +
    L.map(p => row(p, T[p][0] + " · " + LT(["дефицит", "дефіцит", "deficit"]) + " ≈ " + p + " %", T[p][1])).join("") +
    "</div>" +
    (nt ? '<p class="cpn" role="status">' + nt + "</p>" : "") +
    '<span class="muted cph">' +
    PcHl() +
    (nt || L.includes(20) ? "" : " " + Pc20()) +
    "</span>"
  );
}
/* the data changed without a redraw of the sheet (typing, step buttons, «Рассчитать») */
function PcU() {
  const t = o._calc,
    el = w("#cpace");
  if (!t || !el) return;
  const h = PcB(CalM(t));
  el._h !== h && ((el._h = h), (el.innerHTML = h));
}
/* the data of the calculation with the numbers typed right now */
function CalM(t) {
  const v = {};
  for (const [k, s] of [
    ["age", "#cage"],
    ["h", "#chgt"],
    ["w", "#cwt"],
    ["steps", "#csteps"],
    ["ch", "#cch"],
  ]) {
    const i = w(s);
    i && (v[k] = i.value.trim());
  }
  return Object.assign({}, t, v);
}
/* what the norm depends on; CalO = the result on the screen belongs to other data (own calculation only, a client's one works as before) */
const CalK = t => [t.sex, t.age, t.h, t.w, t.steps, t.act, t.int, t.tr, t.ch, t.goal, PcS0(t)].map(x => String(x ?? "").trim()).join("|"),
  CalO = t => !!(t && t._who == null && t.res && t.rk !== CalK(t)),
  CalT = () => ["#tk", "#tp", "#tf", "#tc"].map(x => (w(x) || {}).value || "");
/* the fields above the calculation change: what the person looks at stays in place */
function CalS(f) {
  const r = w("#tgres"),
    p = w(".panel"),
    h = r && r.offsetHeight;
  f();
  r && p && r.offsetHeight !== h && (p.scrollTop += r.offsetHeight - h);
}
/* goal, pace or data changed after «Рассчитать»: the old text goes away, and the numbers it put into the fields (not edited by hand since then) give back the previous ones.
   o._cf = {v: put by the calculation, p: before it}, dropped when the sheet opens */
function CalX() {
  const t = o._calc;
  if (!t || !CalO(CalM(t))) return;
  t.res = t.warn = "";
  const s = w("#cres"),
    i = w("#cwarn"),
    c = o._cf;
  s && ((s.textContent = ""), (s.style.display = "none"));
  i && (i.innerHTML = "");
  o._cf = null;
  c &&
    w("#tk") &&
    String(CalT()) === String(c.v) &&
    CalS(() => {
      ["#tk", "#tp", "#tf", "#tc"].forEach((x, j) => (w(x).value = c.p[j]));
      MshU();
    });
}
document.addEventListener("input", t => {
  t.target && /^(cage|chgt|cwt|csteps|cch)$/.test(t.target.id || "") && (CalX(), PcU());
});
function sd(t, e, n, s, i, pc) {
  if (!i) return 0;
  if (pc && t === "loss") return Math.round(Math.max(s, i * (1 - pc / 100)) / 10) * 10;
  const l = e && n ? e / (n / 100) ** 2 : 25;
  if (t === "mass") return Math.round(Math.max(s, i * 1.12) / 10) * 10;
  if (t === "recomp") return Math.round(Math.max(s, i * 0.95) / 10) * 10;
  if (t === "loss" || t === "dry") {
    const r = l < 25 ? 0.5 : t === "dry" ? 0.75 : 1,
      c = (((e * r) / 100) * 7700) / 7,
      p = Math.min(i * 0.2, Math.max(i * 0.15, c));
    return Math.round(Math.max(s, i - p) / 10) * 10;
  }
  return Math.round(i / 10) * 10;
}
function Nh(t, e, n) {
  const s = e && n ? e / (n / 100) ** 2 : 25,
    i = (ad[t] || ad.keep).slice();
  return (t === "loss" && s < 25 && (i[1] = 0.6), i.map(l => (e * l) / 100));
}
function od(t, e, n, P) {
  if (!e) return "";
  const [s, i] = Nh(t, e, n),
    l = PcR,
    r = c => PcR(c * 4.3);
  const L2 = (f, x, y) => (f(x) === f(y) ? f(y) : f(x) + "–" + f(y));
  if (P && P.pc)
    return (
      "📉 " +
      LT(["Ваш темп: дефицит ≈ ", "Ваш темп: дефіцит ≈ ", "Your pace: deficit ≈ "]) +
      P.pc +
      LT([" % — ориентировочно −", " % — орієнтовно −", " % — roughly −"]) +
      l(P.kg) +
      " " +
      Z() +
      a(" в неделю") +
      " (~" +
      r(P.kg) +
      " " +
      Z() +
      a(" в месяц") +
      "). " +
      a(
        "В первые 1–2 недели вес может уйти быстрее — это вода и гликоген, ориентируйтесь на темп после них. Быстрее 1 % в неделю — риск потерять мышцы и замедлить обмен.",
      )
    );
  return t === "loss" || t === "dry"
    ? "📉 " +
        a("Безопасный темп: ") +
        L2(l, s, i) +
        " " +
        Z() +
        a(" в неделю") +
        " (~" +
        L2(r, s, i) +
        " " +
        Z() +
        a(" в месяц") +
        "). " +
        a(
          "В первые 1–2 недели вес может уйти быстрее — это вода и гликоген, ориентируйтесь на темп после них. Быстрее 1 % в неделю — риск потерять мышцы и замедлить обмен.",
        )
    : t === "mass"
      ? "📈 " +
        a("Здоровый темп набора: ") +
        L2(l, s, i) +
        " " +
        Z() +
        a(" в неделю") +
        " (~" +
        L2(r, s, i) +
        " " +
        Z() +
        a(" в месяц") +
        "). " +
        a(
          "Новички и те, кто возвращается после перерыва, могут расти быстрее в первые 1–2 месяца, опытные — медленнее. Если вес растёт быстрее 1 % в неделю, излишек уходит в жир. Мышцы растут от прогрессии нагрузки: постепенно повышайте рабочие веса или объём.",
        )
      : t === "recomp"
        ? "🔁 " +
          a(
            "Рекомпозиция: вес может неделями стоять на месте или чуть расти — это нормально, мышцы растут, жир уходит. Ориентируйтесь на замеры сантиметровой лентой и фото, а не только на весы.",
          )
        : "⚖️ " + a("Поддержание: колебания до ") + l(i) + " " + Z() + a(" в неделю — это норма.");
}
function MzP(t) {
  const w = At(t.w, 30, 300) || 0,
    F = Math.max(+t.tr || 0, ul(t._who || null, w).perWk || 0),
    st = ks(t.steps) || 0;
  return { pf: F >= 2 ? 2 : F >= 1 || st >= 7500 || +t.cardio > 0 ? 1 : 0, F: Math.round(F * 10) / 10 };
}
function PfK(e, x) {
  const w = e.E && e.E.w;
  return w ? at(Math.round((x / w) * 10) / 10) : "";
}
function PfT(t, e) {
  const R = (k, m) => a(k).replace(/\{(\w)\}/g, (q, c) => m[c]);
  return e.pf < 2 && (t.goal === "recomp" || t.goal === "dry")
    ? ""
    : (e.pf >= 2
        ? "🏋️ " +
          R(
            "Силовые тренировки ~{n}× в неделю — питание как у спортсмена: белок {p} г/кг, углеводы {c} г/кг (топливо для тренировок), жиры не ниже 20 % калорий. Белок делите на 3–5 приёмов, один — в течение 2 ч после тренировки.",
            { n: at(e.F), p: PfK(e, e.p), c: PfK(e, e.c) },
          )
        : e.pf
          ? "🚶 " +
            R(
              "Активность без регулярных силовых: белок {p} г/кг — сохраняет мышцы и даёт сытость. С 2 и более силовыми в неделю Million поднимет белок до 1,6–2,2 г/кг и углеводы.",
              { p: PfK(e, e.p) },
            )
          : "🪑 " +
            R(
              "Малая активность: белок {p} г/кг — без силовых этого достаточно, больше мышцам не даёт. Жиры 20–35 % калорий, углеводы — остаток: крупы, цельнозерновой хлеб, овощи, фрукты. Начнёте тренироваться 2 раза в неделю и чаще — Million пересчитает как для спортсмена.",
              { p: PfK(e, e.p) },
            )) +
        `
`;
}
function PfG(t, e) {
  const R = (k, m) => a(k).replace(/\{(\w)\}/g, (q, c) => m[c]);
  return t.goal === "loss"
    ? `
📉 ` +
        a(
          "Похудение: дефицит 15–20 %, без голодовок; основа рациона — белок, овощи и цельнозерновое. Две силовые в неделю помогут сохранить мышцы.",
        ).replace("15–20 %", PcPr(e) ? "≈ " + PcPr(e) + " %" : "15–20 %")
    : t.goal === "mass"
      ? `
📈 ` +
        a(
          "Без силовых тренировок лишние калории уйдут в жир, а не в мышцы. Добавьте 2–3 силовые в неделю — Million пересчитает белок и углеводы.",
        )
      : t.goal === "recomp" || t.goal === "dry"
        ? `
⚠️ ` + a("Рекомпозиция и сушка работают только вместе с силовыми тренировками. Отметьте выше «Силовых тренировок в неделю».")
        : "";
}
function Mz(t, v, pf) {
  const i = At(t.w, 30, 300);
  if (!i) return null;
  pf == null && (pf = MzP(t).pf);
  const s = At(t.h, 100, 250),
    d = t.sex === "f",
    u = s ? i / (s / 100) ** 2 : 0,
    h = u > 30 ? 27 * (s / 100) ** 2 : i,
    PN = (t.gi || []).includes("panc"),
    m = Math.round(
      h *
        (pf >= 2
          ? { loss: d ? 1.9 : 2, dry: d ? 2.2 : 2.4, recomp: d ? 2 : 2.2, keep: d ? 1.5 : 1.6, mass: d ? 1.8 : 2 }[t.goal] || 1.6
          : (pf ? { loss: 1.6, dry: 2, recomp: 1.8, keep: 1.4, mass: 1.6 } : { loss: 1.4, dry: 1.8, recomp: 1.6, keep: 1.2, mass: 1.4 })[
              t.goal
            ] || 1.2),
    );
  let f = Math.round(
    i * ({ loss: d ? 1 : 0.9, dry: d ? 0.9 : 0.8, recomp: d ? 1.1 : 1, keep: d ? 1 : 0.9, mass: d ? 1.2 : 1.1 }[t.goal] || 0.9),
  );
  (PN || (f = Math.max(Math.round((v * 0.2) / 9), Math.min(f, Math.round((v * 0.35) / 9)))),
    t.goal === "dry" && (f = Math.max(f, d ? 55 : 50)),
    PN && (f = Math.round(i * 0.6)));
  let b = m;
  const x = 50,
    M = () => b * 4 + f * 9 + x * 4 - v;
  if (M() > 0) {
    const j = Math.max(30, Math.round(i * (d ? 0.7 : 0.6)));
    f = Math.max(Math.min(f, j), Math.round(f - M() / 9));
  }
  if (M() > 0) {
    const j = Math.round(h * 1.4);
    b = Math.max(Math.min(b, j), Math.round(b - M() / 4));
  }
  M() > 0 && (v = Math.ceil((b * 4 + f * 9 + x * 4) / 10) * 10);
  let _ = Math.max(x, Math.round((v - b * 4 - f * 9) / 4));
  if (pf >= 2 && !PN) {
    const C0 = Math.round(h * (t.goal === "loss" || t.goal === "dry" ? 2 : 3));
    if (_ < C0) {
      let nd = (C0 - _) * 4;
      const fm = Math.max(Math.round((v * 0.2) / 9), Math.round(i * (d ? 0.8 : 0.7)), t.goal === "dry" ? (d ? 55 : 50) : 0),
        df = Math.max(0, Math.min(f - fm, Math.ceil(nd / 9)));
      ((f -= df), (nd -= df * 9));
      if (nd > 0) {
        const pm = Math.round(h * (t.goal === "dry" ? 2 : 1.6)),
          dp = Math.max(0, Math.min(b - pm, Math.ceil(nd / 4)));
        b -= dp;
      }
      _ = Math.max(x, Math.round((v - b * 4 - f * 9) / 4));
    }
  }
  return { k: v, p: b, f, c: _, pf };
}
function Ih(t) {
  const e = Sc(t);
  if (!e) return null;
  const { h: s, w: i, bmr: l, tdee: r } = e,
    c = r / l,
    pc = PcV(t, e),
    p = sd(t.goal, i, s, l, r, pc),
    P = MzP(t),
    z = Mz(t, p, P.pf);
  return { bmr: l, tdee: r, pal: c, k: z.k, p: z.p, f: z.f, c: z.c, E: e, pf: P.pf, F: P.F, pc };
}
function Ol(t) {
  const e = new Set();
  for (const s of t.ex || []) {
    const i = ed.find(l => l[0] === s);
    i && i[2].forEach(l => e.add(l));
  }
  for (const s of t.gi || []) {
    const i = nd.find(l => l[0] === s);
    i && i[2].forEach(l => e.add(l));
  }
  const n = String(t.exText || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .split(/[,;\n]+/)
    .map(s => s.trim())
    .filter(s => s.length >= 3);
  return (
    pe.forEach((s, i) => {
      const l = (s[0] + " " + s[1] + " " + s[2]).toLowerCase().replace(/ё/g, "е");
      n.some(r => l.includes(r.slice(0, Math.max(3, r.length - 2)))) && e.add(i);
    }),
    e
  );
}
const ro = (t, e) => {
    const n = pe[t];
    return typeof e == "string"
      ? (() => {
          const s = +e,
            i = n[7] || 100;
          return [n[hn], s * i, n[3], n[4], n[5], n[6], s, i];
        })()
      : [n[hn], e, n[3], n[4], n[5], n[6]];
  },
  qa = {
    b: [
      [
        [16, 60],
        [11, 150],
        [27, "1"],
      ],
      [
        [7, "3"],
        [25, "2"],
        [32, 120],
        [14, 20],
      ],
      [
        [9, 200],
        [29, 80],
        [41, 10],
        [72, 30],
      ],
    ],
    l: [
      [
        [0, 180],
        [17, 70],
        [33, 150],
        [36, 8],
      ],
      [
        [2, 160],
        [18, 75],
        [31, 120],
        [32, 120],
        [36, 8],
      ],
      [
        [1, 180],
        [21, 70],
        [64, 150],
        [36, 8],
      ],
      [
        [4, 150],
        [23, "2"],
        [34, 60],
        [36, 5],
      ],
    ],
    s: [
      [
        [11, 170],
        [38, 20],
      ],
      [
        [28, "1"],
        [40, 20],
      ],
      [
        [13, 250],
        [66, "1"],
      ],
      [
        [15, 30],
        [27, "1"],
      ],
    ],
    d: [
      [
        [5, 200],
        [51, "2"],
        [62, 80],
      ],
      [
        [53, 200],
        [19, 60],
        [65, 200],
        [36, 5],
      ],
      [
        [55, 200],
        [20, 70],
        [32, 120],
        [36, 8],
      ],
      [
        [0, 180],
        [24, "1"],
        [63, 150],
        [36, 8],
      ],
    ],
  },
  co = t =>
    [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 15, 44, 52, 53, 55, 56].includes(t)
      ? "p"
      : [36, 37, 38, 39, 40, 14, 35, 70].includes(t)
        ? "f"
        : [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 51, 61, 72, 41, 66, 46, 47, 48, 50, 49, 145, 146, 221, 222].includes(t)
          ? "c"
          : "v";
function $h(t, e, n) {
  const s = new Set(),
    i = [];
  for (const [l, r] of t) {
    let c = l;
    if (
      (e.has(l) && ((c = ((n ? jh : Ph)[co(l)] || []).find(u => !e.has(u) && !s.has(u) && !t.some(h => h[0] === u))), c == null)) ||
      s.has(c)
    )
      continue;
    if ((s.add(c), c === l)) {
      i.push([l, r]);
      continue;
    }
    const p = typeof r == "string" ? +r * (pe[l][7] || 100) : r,
      d = pe[c];
    i.push([c, d[8] && d[7] ? String(Math.max(1, Math.round(p / d[7]))) : Math.max(5, Math.round(p / 5) * 5)]);
  }
  return i;
}
function zh(t) {
  const e = Ol(t || o._calc || {}),
    n = new Set();
  for (const s in qa) for (const i of qa[s]) for (const [l] of i) n.add(l);
  return [...n]
    .filter(s => pe[s] && !e.has(s))
    .map(s => {
      const i = pe[s];
      return { n: i[hn], v: [i[3], i[4], i[5], i[6], i[7] || 0, i[8] ? 1 : 0] };
    });
}
function CAPF(n) {
  const v = {
    41: 20,
    36: 15,
    37: 15,
    40: 35,
    38: 35,
    39: 30,
    70: 35,
    14: 50,
    112: 25,
    16: 110,
    17: 140,
    18: 140,
    19: 140,
    20: 140,
    126: 140,
  }[n];
  if (v) return v;
  if ([46, 47, 48, 49, 50, 127, 128, 271, 272, 273, 274, 275].includes(n)) return 300;
  if ([11, 13, 57, 108, 116, 118, 255, 256, 263].includes(n)) return 300;
  const q = pe[n];
  return q && FrV([q[hn], 100, q[3]]) ? 250 : 1e9;
}
const Qo = [
  [
    "Омлет с овощами и тостом",
    "Омлет з овочами і тостом",
    "Veggie omelette with toast",
    "b",
    [
      [7, "3", "p"],
      [8, "2", "p"],
      [32, 120, "v"],
      [64, 80, "v"],
      [25, "2", "c"],
      [36, 5, "f"],
    ],
    "Яйца взбить, овощи обжарить 3 мин на масле, залить яйцами, под крышкой 5 мин.|Яйця збити, овочі обсмажити 3 хв на олії, залити яйцями, під кришкою 5 хв.|Whisk eggs, sauté veg 3 min in oil, pour eggs over, cover 5 min.",
  ],
  [
    "Овсянка с бананом и орехами",
    "Вівсянка з бананом і горіхами",
    "Oats with banana and nuts",
    "b",
    [
      [16, 60, "c"],
      [12, 200, "v"],
      [27, "1", "c"],
      [39, 15, "f"],
      [15, 20, "p"],
    ],
    "Хлопья сварить на молоке 5 мин, добавить протеин, сверху банан и орехи.|Пластівці зварити на молоці 5 хв, додати протеїн, зверху банан і горіхи.|Cook oats in milk 5 min, stir in protein, top with banana and nuts.",
  ],
  [
    "Сырники с ягодами и йогуртом",
    "Сирники з ягодами та йогуртом",
    "Cottage cheese pancakes with berries",
    "b",
    [
      [9, 200, "p"],
      [7, "1", "p"],
      [16, 30, "c"],
      [29, 100, "v"],
      [11, 80, "p"],
      [36, 5, "f"],
    ],
    "Творог, яйцо и овсяную муку смешать, сформовать, жарить на сухой сковороде по 3 мин с каждой стороны.|Сир, яйце і вівсяне борошно змішати, сформувати, смажити на сухій сковороді по 3 хв з кожного боку.|Mix cottage cheese, egg and oat flour, shape, pan-fry 3 min per side.",
  ],
  [
    "Тост с яйцом пашот и авокадо",
    "Тост з яйцем пашот і авокадо",
    "Poached egg and avocado toast",
    "b",
    [
      [25, "2", "c"],
      [7, "2", "p"],
      [35, 70, "f"],
      [32, 100, "v"],
      [57, 120, "p"],
    ],
    "Яйца сварить пашот 3 мин, авокадо размять с солью и лимоном на тосте, сверху яйцо. Йогурт отдельно.|Яйця зварити пашот 3 хв, авокадо розім'яти з сіллю і лимоном на тості, зверху яйце. Йогурт окремо.|Poach eggs 3 min, mash avocado with salt and lemon on toast, top with egg. Yogurt on the side.",
  ],
  [
    "Йогурт с гранолой и ягодами",
    "Йогурт з гранолою та ягодами",
    "Yogurt with granola and berries",
    "b s",
    [
      [11, 200, "p"],
      [72, 40, "c"],
      [29, 100, "v"],
      [41, 10, "c"],
    ],
    "Слоями в стакан: йогурт, ягоды, гранола, мёд сверху.|Шарами в склянку: йогурт, ягоди, гранола, мед зверху.|Layer yogurt, berries, granola, honey on top.",
  ],
  [
    "Гречка с яйцом и овощами",
    "Гречка з яйцем та овочами",
    "Buckwheat with egg and veg",
    "b",
    [
      [17, 60, "c"],
      [7, "2", "p"],
      [31, 120, "v"],
      [14, 20, "f"],
    ],
    "Гречку отварить 15 мин, яйца сварить вкрутую, подать с огурцом и тёртым сыром.|Гречку відварити 15 хв, яйця зварити круто, подати з огірком і тертим сиром.|Boil buckwheat 15 min, hard-boil eggs, serve with cucumber and grated cheese.",
  ],
  [
    "Курица с рисом и брокколи",
    "Курка з рисом і броколі",
    "Chicken, rice and broccoli",
    "l d",
    [
      [0, 180, "p"],
      [18, 70, "c"],
      [33, 150, "v"],
      [36, 8, "f"],
    ],
    "Грудку запечь 20 мин при 200 °C, рис отварить 15 мин, брокколи на пару 5 мин, сбрызнуть маслом.|Грудку запекти 20 хв при 200 °C, рис відварити 15 хв, броколі на парі 5 хв, збризнути олією.|Bake chicken 20 min at 200 °C, boil rice 15 min, steam broccoli 5 min, drizzle oil.",
  ],
  [
    "Индейка с гречкой и салатом",
    "Індичка з гречкою та салатом",
    "Turkey with buckwheat and salad",
    "l d",
    [
      [1, 170, "p"],
      [17, 70, "c"],
      [32, 120, "v"],
      [31, 120, "v"],
      [36, 8, "f"],
    ],
    "Филе нарезать и потушить 12 мин, гречку отварить, салат из огурца и помидора с маслом.|Філе нарізати і тушкувати 12 хв, гречку відварити, салат з огірка і помідора з олією.|Stew sliced turkey 12 min, boil buckwheat, cucumber-tomato salad with oil.",
  ],
  [
    "Лосось с картофелем и спаржей",
    "Лосось з картоплею і спаржею",
    "Salmon, potatoes and asparagus",
    "l d",
    [
      [4, 150, "p"],
      [23, "2", "c"],
      [170, 120, "v"],
      [180, "0.5", "v"],
    ],
    "Лосось и картофель дольками запечь 20 мин при 200 °C, спаржу последние 8 мин, полить лимоном.|Лосось і картоплю часточками запекти 20 хв при 200 °C, спаржу останні 8 хв, полити лимоном.|Roast salmon and potato wedges 20 min at 200 °C, asparagus the last 8 min, add lemon.",
  ],
  [
    "Паста с курицей и томатами",
    "Паста з куркою і томатами",
    "Pasta with chicken and tomatoes",
    "l",
    [
      [0, 150, "p"],
      [20, 80, "c"],
      [32, 150, "v"],
      [156, 50, "v"],
      [112, 10, "f"],
      [36, 8, "f"],
    ],
    "Курицу обжарить 8 мин, добавить помидоры и шпинат 3 мин, смешать с пастой, посыпать пармезаном.|Курку обсмажити 8 хв, додати помідори і шпинат 3 хв, змішати з пастою, посипати пармезаном.|Fry chicken 8 min, add tomatoes and spinach 3 min, toss with pasta, top with parmesan.",
  ],
  [
    "Говядина с булгуром и овощами",
    "Яловичина з булгуром та овочами",
    "Beef with bulgur and veg",
    "l d",
    [
      [2, 150, "p"],
      [21, 70, "c"],
      [64, 120, "v"],
      [65, 150, "v"],
      [36, 8, "f"],
    ],
    "Говядину нарезать полосками, обжарить 5 мин, добавить перец и кабачок 7 мин, подать с булгуром.|Яловичину нарізати смужками, обсмажити 5 хв, додати перець і кабачок 7 хв, подати з булгуром.|Stir-fry beef strips 5 min, add pepper and zucchini 7 min, serve with bulgur.",
  ],
  [
    "Треска с булгуром и салатом",
    "Тріска з булгуром і салатом",
    "Cod with bulgur and salad",
    "d",
    [
      [5, 200, "p"],
      [21, 60, "c"],
      [34, 80, "v"],
      [32, 120, "v"],
      [36, 10, "f"],
    ],
    "Треску запечь 15 мин при 190 °C с лимоном, булгур залить кипятком на 15 мин, салат с маслом.|Тріску запекти 15 хв при 190 °C з лимоном, булгур залити окропом на 15 хв, салат з олією.|Bake cod 15 min at 190 °C with lemon, soak bulgur in boiling water 15 min, salad with oil.",
  ],
  [
    "Креветки с рисом и овощами",
    "Креветки з рисом та овочами",
    "Shrimp fried rice with veg",
    "l d",
    [
      [55, 200, "p"],
      [18, 70, "c"],
      [64, 100, "v"],
      [163, 100, "v"],
      [7, "1", "p"],
      [36, 8, "f"],
    ],
    "Рис отварить заранее, креветки обжарить 3 мин, добавить овощи и яйцо, затем рис, 3 мин на сильном огне.|Рис відварити заздалегідь, креветки обсмажити 3 хв, додати овочі та яйце, потім рис, 3 хв на сильному вогні.|Pre-cook rice, fry shrimp 3 min, add veg and egg, then rice, 3 min on high heat.",
  ],
  [
    "Куриное стегно с бататом",
    "Куряче стегно з бататом",
    "Chicken thigh with sweet potato",
    "l d",
    [
      [53, "2", "p"],
      [24, "1", "c"],
      [33, 150, "v"],
    ],
    "Стегна и батат дольками запечь 30 мин при 200 °C, брокколи добавить на последние 10 мин.|Стегна і батат часточками запекти 30 хв при 200 °C, броколі додати на останні 10 хв.|Roast thighs and sweet potato 30 min at 200 °C, add broccoli for the last 10 min.",
  ],
  [
    "Тунец с картофелем и салатом",
    "Тунець з картоплею і салатом",
    "Tuna potato salad",
    "l",
    [
      [6, 140, "p"],
      [51, "2", "c"],
      [34, 80, "v"],
      [31, 120, "v"],
      [7, "1", "p"],
      [36, 8, "f"],
    ],
    "Картофель отварить, остудить, нарезать; смешать с тунцом, яйцом, огурцом, листьями салата и маслом.|Картоплю відварити, остудити, нарізати; змішати з тунцем, яйцем, огірком, листям салату та олією.|Boil, cool and dice potatoes; toss with tuna, egg, cucumber, lettuce and oil.",
  ],
  [
    "Омлет с творогом и салатом",
    "Омлет з сиром і салатом",
    "Omelette with cottage cheese and salad",
    "d",
    [
      [7, "3", "p"],
      [9, 100, "p"],
      [34, 60, "v"],
      [32, 120, "v"],
      [25, "1", "c"],
      [36, 5, "f"],
    ],
    "Яйца с творогом взбить, запечь в сковороде под крышкой 7 мин, подать с салатом и хлебом.|Яйця з сиром збити, запекти на сковороді під кришкою 7 хв, подати з салатом і хлібом.|Whisk eggs with cottage cheese, cook covered 7 min, serve with salad and bread.",
  ],
  [
    "Тофу с рисом и овощами",
    "Тофу з рисом та овочами",
    "Tofu, rice and veg stir-fry",
    "l d",
    [
      [44, 250, "p"],
      [18, 70, "c"],
      [64, 120, "v"],
      [33, 100, "v"],
      [36, 8, "f"],
    ],
    "Тофу обжарить кубиками 6 мин, добавить овощи 5 мин и немного соевого соуса, подать с рисом.|Тофу обсмажити кубиками 6 хв, додати овочі 5 хв і трохи соєвого соусу, подати з рисом.|Fry tofu cubes 6 min, add veg 5 min and a dash of soy sauce, serve with rice.",
  ],
  [
    "Творог с ягодами",
    "Сир з ягодами",
    "Cottage cheese with berries",
    "s",
    [
      [9, 180, "p"],
      [29, 100, "v"],
      [41, 10, "c"],
    ],
    "Творог смешать с ягодами и мёдом.|Сир змішати з ягодами і медом.|Mix cottage cheese with berries and honey.",
  ],
  [
    "Яблоко с арахисовой пастой",
    "Яблуко з арахісовою пастою",
    "Apple with peanut butter",
    "s",
    [
      [28, "1", "c"],
      [40, 20, "f"],
      [11, 150, "p"],
    ],
    "Яблоко дольками, арахисовая паста для макания, йогурт отдельно.|Яблуко часточками, арахісова паста для вмочування, йогурт окремо.|Apple slices with peanut butter for dipping, yogurt on the side.",
  ],
  [
    "Кефир с бананом",
    "Кефір з бананом",
    "Kefir and banana",
    "s",
    [
      [13, 250, "p"],
      [27, "1", "c"],
      [38, 15, "f"],
    ],
    "Банан и кефир взбить блендером, орехи отдельно.|Банан і кефір збити блендером, горіхи окремо.|Blend banana with kefir, nuts on the side.",
  ],
  [
    "Протеиновый коктейль с бананом",
    "Протеїновий коктейль з бананом",
    "Protein shake with banana",
    "s",
    [
      [15, 30, "p"],
      [12, 250, "v"],
      [27, "1", "c"],
    ],
    "Протеин, молоко и банан взбить блендером.|Протеїн, молоко і банан збити блендером.|Blend protein, milk and banana.",
  ],
  [
    "Яйца с овощами",
    "Яйця з овочами",
    "Boiled eggs with veg",
    "s b",
    [
      [7, "2", "p"],
      [31, 120, "v"],
      [32, 100, "v"],
      [28, "1", "c"],
    ],
    "Яйца сварить вкрутую 9 мин, подать с огурцом, помидором и яблоком.|Яйця зварити круто 9 хв, подати з огірком, помідором і яблуком.|Hard-boil eggs 9 min, serve with cucumber, tomato and an apple.",
  ],
  [
    "Хумус с овощами",
    "Хумус з овочами",
    "Hummus with veg sticks",
    "s",
    [
      [175, 80, "f"],
      [62, "1", "v"],
      [31, 120, "v"],
      [64, 80, "v"],
      [26, "2", "c"],
    ],
    "Морковь, огурец и перец нарезать палочками, макать в хумус, хлебцы отдельно.|Моркву, огірок і перець нарізати брусочками, вмочувати в хумус, хлібці окремо.|Cut carrot, cucumber and pepper into sticks, dip in hummus, crispbread on the side.",
  ],
  [
    "Фрукты с орехами",
    "Фрукти з горіхами",
    "Fruit with nuts",
    "s",
    [
      [30, "1", "c"],
      [28, "1", "c"],
      [38, 20, "f"],
    ],
    "Апельсин, яблоко и горсть миндаля.|Апельсин, яблуко і жменя мигдалю.|An orange, an apple and a handful of almonds.",
  ],
  [
    "Курица с картофелем и овощами",
    "Курка з картоплею та овочами",
    "Chicken with potatoes and veg",
    "b l d",
    [
      [0, 160, "p"],
      [51, "2", "c"],
      [62, "1", "v"],
      [65, 150, "v"],
      [36, 8, "f"],
    ],
    "Курицу, картофель, морковь и кабачок нарезать, запечь 30 мин при 200 °C с маслом и специями.|Курку, картоплю, моркву і кабачок нарізати, запекти 30 хв при 200 °C з олією і спеціями.|Chop chicken, potatoes, carrot and zucchini, roast 30 min at 200 °C with oil and spices.",
  ],
  [
    "Хлебцы с сыром и овощами",
    "Хлібці з сиром та овочами",
    "Crispbread with cheese and veg",
    "s",
    [
      [26, "3", "c"],
      [14, 30, "f"],
      [31, 100, "v"],
      [11, 120, "p"],
    ],
    "Хлебцы с сыром и огурцом, йогурт отдельно.|Хлібці з сиром і огірком, йогурт окремо.|Crispbread with cheese and cucumber, yogurt on the side.",
  ],
  [
    "Гречка с яйцом и огурцом",
    "Гречка з яйцем і огірком",
    "Buckwheat, eggs and cucumber",
    "b l",
    [
      [47, 150, "c"],
      [7, "2", "p"],
      [31, 100, "v"],
      [36, 5, "f"],
    ],
    "Гречку разогреть, яйца сварить 9 мин, огурец нарезать, полить маслом.|Гречку розігріти, яйця зварити 9 хв, огірок нарізати, полити олією.|Warm the buckwheat, boil eggs 9 min, slice cucumber, drizzle with oil.",
  ],
  [
    "Творог с ягодами и мёдом",
    "Сир з ягодами й медом",
    "Cottage cheese, berries, honey",
    "b s",
    [
      [9, 180, "p"],
      [29, 100, "c"],
      [41, 10, "c"],
    ],
    "Творог размять вилкой, сверху ягоды и мёд.|Сир розім’яти виделкою, зверху ягоди й мед.|Mash the cottage cheese, top with berries and honey.",
  ],
  [
    "Скир с гранолой и клубникой",
    "Скір з гранолою і полуницею",
    "Skyr, granola, strawberries",
    "b s",
    [
      [118, 170, "p"],
      [72, 40, "c"],
      [67, 100, "c"],
    ],
    "Скир выложить в миску, сверху клубника и гранола.|Скір викласти в миску, зверху полуниця й гранола.|Spoon skyr into a bowl, top with strawberries and granola.",
  ],
  [
    "Омлет со шпинатом и сыром",
    "Омлет зі шпинатом і сиром",
    "Spinach and cheese omelette",
    "b d",
    [
      [7, "3", "p"],
      [156, 80, "v"],
      [14, 20, "f"],
      [25, "1", "c"],
    ],
    "Шпинат прогреть 1 мин, залить взбитыми яйцами, посыпать сыром, под крышкой 5 мин.|Шпинат прогріти 1 хв, залити збитими яйцями, посипати сиром, під кришкою 5 хв.|Wilt spinach 1 min, pour in beaten eggs, add cheese, cover 5 min.",
  ],
  [
    "Овсяноблин с бананом",
    "Вівсяноблин з бананом",
    "Oat pancake with banana",
    "b",
    [
      [16, 50, "c"],
      [7, "2", "p"],
      [27, "1", "c"],
      [36, 5, "f"],
    ],
    "Хлопья смешать с яйцами, жарить 3 мин с каждой стороны, сверху банан.|Пластівці змішати з яйцями, смажити по 3 хв з кожного боку, зверху банан.|Mix oats with eggs, fry 3 min per side, top with sliced banana.",
  ],
  [
    "Сырники на рисовой муке",
    "Сирники на рисовому борошні",
    "Rice-flour syrniki",
    "b",
    [
      [9, 200, "p"],
      [7, "1", "p"],
      [289, 30, "c"],
      [186, 80, "c"],
      [36, 5, "f"],
    ],
    "Творог, яйцо и муку смешать, сформовать сырники, жарить по 4 мин. Подать с малиной.|Сир, яйце й борошно змішати, сформувати сирники, смажити по 4 хв. Подати з малиною.|Mix cottage cheese, egg and flour, shape, fry 4 min per side. Serve with raspberries.",
  ],
  [
    "Тост с авокадо и яйцом",
    "Тост з авокадо і яйцем",
    "Avocado toast with eggs",
    "b",
    [
      [25, "2", "c"],
      [35, 60, "f"],
      [7, "2", "p"],
      [298, "5", "v"],
    ],
    "Хлеб подсушить, намазать размятым авокадо, сверху яйца пашот и черри.|Хліб підсушити, намастити розім’ятим авокадо, зверху яйця пашот і чері.|Toast the bread, spread mashed avocado, top with poached eggs and cherry tomatoes.",
  ],
  [
    "Рисовая каша на кокосовом",
    "Рисова каша на кокосовому",
    "Coconut rice porridge",
    "b",
    [
      [18, 50, "c"],
      [264, 200, "v"],
      [27, "1", "c"],
      [251, 20, "p"],
    ],
    "Рис варить в кокосовом молоке 18 мин, вмешать протеин, сверху банан.|Рис варити в кокосовому молоці 18 хв, вмішати протеїн, зверху банан.|Simmer rice in coconut milk 18 min, stir in protein, top with banana.",
  ],
  [
    "Пшённая каша с тыквой",
    "Пшоняна каша з гарбузом",
    "Millet porridge with pumpkin",
    "b",
    [
      [122, 60, "c"],
      [162, 150, "v"],
      [12, 150, "v"],
      [9, 100, "p"],
      [41, 10, "c"],
    ],
    "Пшено промыть, варить с тыквой и молоком 20 мин, подать с творогом и мёдом.|Пшоно промити, варити з гарбузом і молоком 20 хв, подати з сиром і медом.|Rinse millet, simmer with pumpkin and milk 20 min, serve with cottage cheese and honey.",
  ],
  [
    "Яичница с помидорами",
    "Яєчня з помідорами",
    "Fried eggs with tomatoes",
    "b",
    [
      [7, "3", "p"],
      [32, "1", "v"],
      [133, "1", "c"],
      [36, 5, "f"],
    ],
    "Помидор обжарить 2 мин, разбить яйца, жарить под крышкой 4 мин. Подать с хлебом.|Помідор обсмажити 2 хв, розбити яйця, смажити під кришкою 4 хв. Подати з хлібом.|Fry tomato 2 min, crack in eggs, cover 4 min. Serve with rye bread.",
  ],
  [
    "Чиа-пудинг с манго",
    "Чіа-пудинг з манго",
    "Chia pudding with mango",
    "b s",
    [
      [71, 25, "f"],
      [107, 200, "v"],
      [190, 120, "c"],
      [251, 20, "p"],
    ],
    "Чиа и протеин залить молоком, убрать на ночь в холодильник, утром добавить манго.|Чіа й протеїн залити молоком, прибрати на ніч у холодильник, вранці додати манго.|Stir chia and protein into milk, chill overnight, top with mango in the morning.",
  ],
  [
    "Бутерброд с лососем",
    "Бутерброд з лососем",
    "Salmon open sandwich",
    "b s",
    [
      [133, "2", "c"],
      [237, 60, "p"],
      [110, 30, "f"],
      [31, 80, "v"],
    ],
    "Хлеб намазать творожным сыром, сверху лосось и ломтики огурца.|Хліб намастити вершковим сиром, зверху лосось і скибочки огірка.|Spread cream cheese on rye bread, top with salmon and cucumber slices.",
  ],
  [
    "Гречневые хлопья с кефиром",
    "Гречані пластівці з кефіром",
    "Buckwheat flakes with kefir",
    "b s",
    [
      [277, 50, "c"],
      [13, 250, "p"],
      [67, 100, "c"],
    ],
    "Хлопья залить кефиром на 10 мин, сверху клубника.|Пластівці залити кефіром на 10 хв, зверху полуниця.|Soak flakes in kefir 10 min, top with strawberries.",
  ],
  [
    "Тофу-скрэмбл с овощами",
    "Тофу-скрембл з овочами",
    "Tofu scramble with veg",
    "b d",
    [
      [44, 200, "p"],
      [64, 80, "v"],
      [156, 50, "v"],
      [283, "2", "c"],
      [36, 5, "f"],
    ],
    "Перец обжарить 3 мин, раскрошить тофу, добавить шпинат и куркуму, 4 мин. С хлебцами.|Перець обсмажити 3 хв, розкришити тофу, додати шпинат і куркуму, 4 хв. З хлібцями.|Sauté pepper 3 min, crumble in tofu, add spinach and turmeric, 4 min. Serve with crispbread.",
  ],
  [
    "Блинчики на овсяной муке",
    "Млинці на вівсяному борошні",
    "Oat-flour crepes",
    "b",
    [
      [288, 40, "c"],
      [7, "1", "p"],
      [104, 100, "v"],
      [10, 120, "p"],
      [36, 5, "f"],
    ],
    "Муку, яйцо и молоко взбить, жарить тонкие блины по 1 мин, начинить творогом.|Борошно, яйце й молоко збити, смажити тонкі млинці по 1 хв, начинити сиром.|Whisk flour, egg and milk, fry thin crepes 1 min per side, fill with cottage cheese.",
  ],
  [
    "Омлет с курицей и кабачком",
    "Омлет з куркою і кабачком",
    "Chicken and zucchini omelette",
    "b l d",
    [
      [7, "2", "p"],
      [52, 80, "p"],
      [65, 100, "v"],
      [64, 60, "v"],
      [36, 5, "f"],
    ],
    "Кабачок и перец обжарить 4 мин, добавить курицу, залить яйцами, под крышкой 5 мин.|Кабачок і перець обсмажити 4 хв, додати курку, залити яйцями, під кришкою 5 хв.|Sauté zucchini and pepper 4 min, add chicken, pour in eggs, cover 5 min.",
  ],
  [
    "Овсянка с яблоком и корицей",
    "Вівсянка з яблуком і корицею",
    "Oats with apple and cinnamon",
    "b",
    [
      [16, 60, "c"],
      [104, 200, "v"],
      [28, "1", "c"],
      [38, 15, "f"],
      [15, 20, "p"],
    ],
    "Хлопья сварить на молоке 5 мин, вмешать протеин, сверху тёртое яблоко, корица и миндаль.|Пластівці зварити на молоці 5 хв, вмішати протеїн, зверху терте яблуко, кориця й мигдаль.|Cook oats in milk 5 min, stir in protein, top with grated apple, cinnamon and almonds.",
  ],
  [
    "Рисовые хлебцы с арахисом",
    "Рисові хлібці з арахісом",
    "Rice cakes with peanut butter",
    "b s",
    [
      [137, "3", "c"],
      [40, 20, "f"],
      [27, "1", "c"],
      [256, 150, "p"],
    ],
    "Хлебцы намазать пастой, сверху банан. Йогурт — отдельно.|Хлібці намастити пастою, зверху банан. Йогурт — окремо.|Spread peanut butter on rice cakes, top with banana. Yogurt on the side.",
  ],
  [
    "Яйца пашот с киноа",
    "Яйця пашот з кіноа",
    "Poached eggs with quinoa",
    "b l",
    [
      [7, "2", "p"],
      [128, 120, "c"],
      [156, 80, "v"],
      [36, 5, "f"],
    ],
    "Яйца варить в кипящей воде 3 мин, подать на киноа со шпинатом, полить маслом.|Яйця варити в окропі 3 хв, подати на кіноа зі шпинатом, полити олією.|Poach eggs 3 min, serve over quinoa with spinach, drizzle with oil.",
  ],
  [
    "Творожная запеканка",
    "Сирна запіканка",
    "Cottage cheese bake",
    "b s",
    [
      [9, 200, "p"],
      [7, "1", "p"],
      [123, 20, "c"],
      [69, 15, "c"],
    ],
    "Всё смешать, выложить в форму, запекать 30 мин при 180 °C.|Усе змішати, викласти у форму, запікати 30 хв при 180 °C.|Mix everything, put in a dish, bake 30 min at 180 °C.",
  ],
  [
    "Сэндвич с индейкой",
    "Сендвіч з індичкою",
    "Turkey sandwich",
    "b l s",
    [
      [25, "2", "c"],
      [235, 80, "p"],
      [34, 30, "v"],
      [32, "1", "v"],
      [208, 10, "v"],
    ],
    "Хлеб намазать горчицей, выложить салат, индейку и помидор.|Хліб намастити гірчицею, викласти салат, індичку й помідор.|Spread mustard on bread, layer lettuce, turkey and tomato.",
  ],
  [
    "Киноа с ягодами и йогуртом",
    "Кіноа з ягодами і йогуртом",
    "Quinoa, berries and yogurt",
    "b",
    [
      [128, 150, "c"],
      [186, 80, "c"],
      [39, 15, "f"],
      [11, 150, "p"],
    ],
    "Тёплую киноа смешать с йогуртом, сверху малина и орехи.|Теплу кіноа змішати з йогуртом, зверху малина й горіхи.|Mix warm quinoa with yogurt, top with raspberries and walnuts.",
  ],
  [
    "Овсянка на безлактозном",
    "Вівсянка на безлактозному",
    "Oats with lactose-free milk",
    "b",
    [
      [16, 60, "c"],
      [262, 200, "v"],
      [67, 100, "c"],
      [251, 20, "p"],
      [71, 10, "f"],
    ],
    "Хлопья сварить на молоке 5 мин, вмешать протеин, сверху клубника и чиа.|Пластівці зварити на молоці 5 хв, вмішати протеїн, зверху полуниця й чіа.|Cook oats in milk 5 min, stir in protein, top with strawberries and chia.",
  ],
  [
    "Гречка с молоком и творогом",
    "Гречка з молоком і сиром",
    "Buckwheat with milk and curd",
    "b",
    [
      [47, 150, "c"],
      [104, 150, "v"],
      [9, 120, "p"],
    ],
    "Гречку залить горячим молоком, подать с творогом.|Гречку залити гарячим молоком, подати з сиром.|Pour hot milk over buckwheat, serve with cottage cheese.",
  ],
  [
    "Кукурузные хлебцы с тунцом",
    "Кукурудзяні хлібці з тунцем",
    "Corn cakes with tuna",
    "b s",
    [
      [284, "4", "c"],
      [6, 100, "p"],
      [31, 80, "v"],
      [36, 5, "f"],
    ],
    "Тунец размять с маслом, выложить на хлебцы, сверху огурец.|Тунець розім’яти з олією, викласти на хлібці, зверху огірок.|Mash tuna with oil, spread on corn cakes, top with cucumber.",
  ],
  [
    "Индейка с булгуром",
    "Індичка з булгуром",
    "Turkey with bulgur",
    "l d",
    [
      [1, 150, "p"],
      [50, 150, "c"],
      [65, 150, "v"],
      [36, 8, "f"],
    ],
    "Индейку и кабачок нарезать, тушить 15 мин, подать с булгуром.|Індичку й кабачок нарізати, тушкувати 15 хв, подати з булгуром.|Dice turkey and zucchini, braise 15 min, serve with bulgur.",
  ],
  [
    "Куриные бёдра с бататом",
    "Курячі стегна з бататом",
    "Chicken thighs, sweet potato",
    "l d",
    [
      [53, 160, "p"],
      [24, 200, "c"],
      [163, 120, "v"],
      [36, 5, "f"],
    ],
    "Бёдра и батат запекать 30 мин при 200 °C, фасоль отварить 5 мин.|Стегна й батат запікати 30 хв при 200 °C, квасолю відварити 5 хв.|Roast thighs and sweet potato 30 min at 200 °C, boil beans 5 min.",
  ],
  [
    "Тефтели из индейки с рисом",
    "Тефтелі з індички з рисом",
    "Turkey meatballs with rice",
    "l d",
    [
      [83, 160, "p"],
      [46, 150, "c"],
      [299, 150, "v"],
      [36, 5, "f"],
    ],
    "Из фарша скатать тефтели, тушить в томатах 20 мин, подать с рисом.|З фаршу скачати тефтелі, тушкувати в томатах 20 хв, подати з рисом.|Roll mince into meatballs, simmer in tomatoes 20 min, serve with rice.",
  ],
  [
    "Паста с курицей в томатах",
    "Паста з куркою в томатах",
    "Chicken pasta in tomato sauce",
    "l d",
    [
      [48, 180, "c"],
      [52, 120, "p"],
      [299, 150, "v"],
      [112, 15, "f"],
      [36, 5, "f"],
    ],
    "Томаты прогреть 10 мин, добавить курицу и пасту, сверху пармезан.|Томати прогріти 10 хв, додати курку й пасту, зверху пармезан.|Simmer tomatoes 10 min, add chicken and pasta, top with parmesan.",
  ],
  [
    "Плов с курицей",
    "Плов з куркою",
    "Chicken pilaf",
    "l d",
    [
      [126, 70, "c"],
      [53, 150, "p"],
      [62, 100, "v"],
      [159, 50, "v"],
      [36, 10, "f"],
    ],
    "Курицу, морковь и лук обжарить 8 мин, добавить рис и воду 1:2, томить 20 мин.|Курку, моркву й цибулю обсмажити 8 хв, додати рис і воду 1:2, томити 20 хв.|Brown chicken, carrot and onion 8 min, add rice and water 1:2, cook 20 min.",
  ],
  [
    "Курица карри с рисом",
    "Курка карі з рисом",
    "Chicken curry with rice",
    "l d",
    [
      [0, 160, "p"],
      [126, 70, "c"],
      [264, 100, "v"],
      [156, 60, "v"],
      [36, 5, "f"],
    ],
    "Курицу обжарить 5 мин с карри, влить молоко, тушить 10 мин, добавить шпинат. С рисом.|Курку обсмажити 5 хв з карі, влити молоко, тушкувати 10 хв, додати шпинат. З рисом.|Brown chicken with curry 5 min, add milk, simmer 10 min, add spinach. Serve with rice.",
  ],
  [
    "Паровые котлеты с гречкой",
    "Парові котлети з гречкою",
    "Steamed patties, buckwheat",
    "l d",
    [
      [84, 160, "p"],
      [7, "1", "p"],
      [47, 150, "c"],
      [65, 120, "v"],
    ],
    "Фарш смешать с яйцом, сформовать котлеты, готовить на пару 20 мин. С гречкой и кабачком.|Фарш змішати з яйцем, сформувати котлети, готувати на парі 20 хв. З гречкою й кабачком.|Mix mince with egg, shape patties, steam 20 min. Serve with buckwheat and zucchini.",
  ],
  [
    "Индейка с полентой",
    "Індичка з полентою",
    "Turkey with polenta",
    "l d",
    [
      [1, 150, "p"],
      [274, 200, "c"],
      [156, 60, "v"],
      [36, 5, "f"],
    ],
    "Индейку обжарить по 5 мин, подать с полентой и шпинатом.|Індичку обсмажити по 5 хв, подати з полентою й шпинатом.|Pan-fry turkey 5 min per side, serve with polenta and spinach.",
  ],
  [
    "Курица с пшеном и тыквой",
    "Курка з пшоном і гарбузом",
    "Chicken, millet and pumpkin",
    "l d",
    [
      [53, 150, "p"],
      [273, 150, "c"],
      [162, 150, "v"],
      [36, 5, "f"],
    ],
    "Курицу и тыкву запекать 30 мин при 200 °C, подать с пшеном.|Курку й гарбуз запікати 30 хв при 200 °C, подати з пшоном.|Roast chicken and pumpkin 30 min at 200 °C, serve with millet.",
  ],
  [
    "Салат с курицей и киноа",
    "Салат з куркою і кіноа",
    "Chicken and quinoa salad",
    "l d",
    [
      [52, 140, "p"],
      [128, 120, "c"],
      [35, 50, "f"],
      [34, 60, "v"],
      [31, 80, "v"],
      [298, "5", "v"],
    ],
    "Всё нарезать, смешать, заправить лимонным соком.|Усе нарізати, змішати, заправити лимонним соком.|Chop everything, toss, dress with lemon juice.",
  ],
  [
    "Греческий салат с курицей",
    "Грецький салат з куркою",
    "Greek salad with chicken",
    "l d",
    [
      [52, 120, "p"],
      [31, 120, "v"],
      [32, "1", "v"],
      [60, 40, "f"],
      [301, 20, "f"],
      [285, "1", "c"],
    ],
    "Овощи крупно нарезать, добавить курицу, фету и оливки. Пита — отдельно.|Овочі крупно нарізати, додати курку, фету й оливки. Піта — окремо.|Chop veg, add chicken, feta and olives. Pita on the side.",
  ],
  [
    "Цезарь с курицей",
    "Цезар з куркою",
    "Chicken Caesar",
    "l d",
    [
      [52, 140, "p"],
      [302, 100, "v"],
      [112, 15, "f"],
      [138, 20, "c"],
      [256, 50, "v"],
      [298, "4", "v"],
    ],
    "Йогурт смешать с горчицей и чесноком — соус. Салат, курица, черри, сухари, пармезан.|Йогурт змішати з гірчицею й часником — соус. Салат, курка, чері, сухарики, пармезан.|Mix yogurt with mustard and garlic for dressing. Add lettuce, chicken, tomatoes, croutons, parmesan.",
  ],
  [
    "Буррито-боул с курицей",
    "Буріто-боул з куркою",
    "Chicken burrito bowl",
    "l d",
    [
      [52, 140, "p"],
      [127, 150, "c"],
      [174, 80, "c"],
      [165, 50, "c"],
      [64, 60, "v"],
      [35, 40, "f"],
    ],
    "В миску выложить рис, фасоль, кукурузу, курицу, перец и авокадо, сбрызнуть лаймом.|У миску викласти рис, квасолю, кукурудзу, курку, перець і авокадо, збризнути лаймом.|Layer rice, beans, corn, chicken, pepper and avocado, squeeze over lime.",
  ],
  [
    "Ризотто с курицей и грибами",
    "Різото з куркою і грибами",
    "Chicken mushroom risotto",
    "l d",
    [
      [18, 70, "c"],
      [0, 140, "p"],
      [166, 120, "v"],
      [159, 30, "v"],
      [112, 10, "f"],
      [36, 5, "f"],
    ],
    "Лук и грибы обжарить, добавить рис, вливать бульон по половнику 20 мин, курицу, пармезан.|Цибулю й гриби обсмажити, додати рис, вливати бульйон по ополонику 20 хв, курку, пармезан.|Sauté onion and mushrooms, add rice, add stock ladle by ladle 20 min, then chicken and parmesan.",
  ],
  [
    "Гречневая лапша с курицей",
    "Гречана локшина з куркою",
    "Soba noodles with chicken",
    "l d",
    [
      [130, 70, "c"],
      [0, 140, "p"],
      [64, 80, "v"],
      [62, 60, "v"],
      [207, 15, "v"],
      [202, 5, "f"],
    ],
    "Лапшу отварить 5 мин. Курицу и овощи обжарить 7 мин, добавить лапшу и соус, посыпать кунжутом.|Локшину відварити 5 хв. Курку й овочі обсмажити 7 хв, додати локшину й соус, посипати кунжутом.|Boil noodles 5 min. Stir-fry chicken and veg 7 min, add noodles and sauce, sprinkle sesame.",
  ],
  [
    "Курица с капустой и гречкой",
    "Курка з капустою і гречкою",
    "Chicken, cabbage, buckwheat",
    "l d",
    [
      [53, 150, "p"],
      [63, 200, "v"],
      [62, 50, "v"],
      [47, 150, "c"],
      [36, 8, "f"],
    ],
    "Капусту с морковью тушить 15 мин, добавить курицу ещё на 15 мин. С гречкой.|Капусту з морквою тушкувати 15 хв, додати курку ще на 15 хв. З гречкою.|Braise cabbage and carrot 15 min, add chicken 15 min more. Serve with buckwheat.",
  ],
  [
    "Куриная печень с рисом",
    "Куряча печінка з рисом",
    "Chicken livers with rice",
    "l d",
    [
      [81, 150, "p"],
      [46, 150, "c"],
      [62, 60, "v"],
      [36, 8, "f"],
    ],
    "Печень обжарить по 3 мин, добавить морковь, тушить 7 мин. С рисом.|Печінку обсмажити по 3 хв, додати моркву, тушкувати 7 хв. З рисом.|Fry livers 3 min per side, add carrot, braise 7 min. Serve with rice.",
  ],
  [
    "Желудки с картофелем",
    "Шлунки з картоплею",
    "Chicken gizzards with potatoes",
    "l d",
    [
      [225, 180, "p"],
      [23, 200, "c"],
      [159, 40, "v"],
      [62, 50, "v"],
      [36, 8, "f"],
    ],
    "Желудки отварить 40 мин, затем тушить с овощами и картофелем 20 мин.|Шлунки відварити 40 хв, потім тушкувати з овочами й картоплею 20 хв.|Boil gizzards 40 min, then braise with veg and potatoes 20 min.",
  ],
  [
    "Сердечки с гречкой",
    "Серця з гречкою",
    "Chicken hearts with buckwheat",
    "l d",
    [
      [224, 160, "p"],
      [47, 150, "c"],
      [159, 40, "v"],
      [31, 100, "v"],
    ],
    "Сердечки тушить с луком 25 мин, подать с гречкой и огурцом.|Серця тушкувати з цибулею 25 хв, подати з гречкою й огірком.|Braise hearts with onion 25 min, serve with buckwheat and cucumber.",
  ],
  [
    "Утка с яблоком и диким рисом",
    "Качка з яблуком і диким рисом",
    "Duck, apple and wild rice",
    "l d",
    [
      [79, 150, "p"],
      [270, 50, "c"],
      [28, "1", "c"],
      [36, 5, "f"],
    ],
    "Утку обжарить по 5 мин, запечь с дольками яблока 15 мин. Дикий рис варить 40 мин.|Качку обсмажити по 5 хв, запекти з часточками яблука 15 хв. Дикий рис варити 40 хв.|Sear duck 5 min per side, roast with apple wedges 15 min. Cook wild rice 40 min.",
  ],
  [
    "Кролик с картофелем",
    "Кролик з картоплею",
    "Rabbit with potatoes",
    "l d",
    [
      [78, 160, "p"],
      [23, 200, "c"],
      [62, 60, "v"],
      [36, 5, "f"],
    ],
    "Кролика тушить с морковью 50 мин, добавить картофель ещё на 20 мин.|Кролика тушкувати з морквою 50 хв, додати картоплю ще на 20 хв.|Braise rabbit with carrot 50 min, add potatoes for 20 min more.",
  ],
  [
    "Суп куриный с рисом",
    "Суп курячий з рисом",
    "Chicken and rice soup",
    "l d",
    [
      [0, 120, "p"],
      [18, 40, "c"],
      [23, 120, "c"],
      [62, 60, "v"],
      [169, 10, "v"],
    ],
    "Курицу варить 20 мин, добавить рис, картофель и морковь, ещё 15 мин, зелень.|Курку варити 20 хв, додати рис, картоплю й моркву, ще 15 хв, зелень.|Simmer chicken 20 min, add rice, potato and carrot, 15 min more, then herbs.",
  ],
  [
    "Суп с фрикадельками",
    "Суп з фрикадельками",
    "Meatball soup",
    "l d",
    [
      [83, 120, "p"],
      [23, 120, "c"],
      [62, 50, "v"],
      [65, 100, "v"],
      [169, 10, "v"],
    ],
    "Овощи варить 10 мин, опустить фрикадельки из фарша, ещё 12 мин, зелень.|Овочі варити 10 хв, опустити фрикадельки з фаршу, ще 12 хв, зелень.|Simmer veg 10 min, drop in mince meatballs, 12 min more, add herbs.",
  ],
  [
    "Тыквенный крем-суп",
    "Гарбузовий крем-суп",
    "Pumpkin cream soup",
    "l d",
    [
      [162, 250, "v"],
      [23, 100, "c"],
      [264, 80, "v"],
      [52, 100, "p"],
      [200, 10, "f"],
    ],
    "Тыкву и картофель варить 20 мин, взбить с молоком, подать с курицей и семечками.|Гарбуз і картоплю варити 20 хв, збити з молоком, подати з куркою й насінням.|Boil pumpkin and potato 20 min, blend with milk, serve with chicken and seeds.",
  ],
  [
    "Суп из чечевицы с курицей",
    "Суп із сочевиці з куркою",
    "Lentil soup with chicken",
    "l d",
    [
      [311, 60, "c"],
      [23, 100, "c"],
      [62, 80, "v"],
      [52, 80, "p"],
      [36, 8, "f"],
    ],
    "Чечевицу с картофелем и морковью варить 20 мин, взбить, добавить курицу.|Сочевицю з картоплею й морквою варити 20 хв, збити, додати курку.|Simmer lentils, potato and carrot 20 min, blend, add chicken.",
  ],
  [
    "Гороховый суп с курицей",
    "Гороховий суп з куркою",
    "Pea soup with chicken",
    "l d",
    [
      [309, 50, "c"],
      [52, 100, "p"],
      [23, 100, "c"],
      [62, 50, "v"],
      [159, 30, "v"],
    ],
    "Горох замочить на ночь, варить 50 мин, добавить овощи ещё на 20 мин, затем курицу.|Горох замочити на ніч, варити 50 хв, додати овочі ще на 20 хв, потім курку.|Soak peas overnight, simmer 50 min, add veg 20 min more, then chicken.",
  ],
  [
    "Рис с яйцом и овощами",
    "Рис з яйцем і овочами",
    "Egg fried rice",
    "l d",
    [
      [46, 180, "c"],
      [7, "2", "p"],
      [164, 60, "c"],
      [62, 50, "v"],
      [207, 10, "v"],
      [36, 8, "f"],
    ],
    "Морковь и горошек обжарить 4 мин, добавить рис и яйца, мешать 3 мин, соус.|Моркву й горошок обсмажити 4 хв, додати рис і яйця, мішати 3 хв, соус.|Stir-fry carrot and peas 4 min, add rice and eggs, toss 3 min, add soy sauce.",
  ],
  [
    "Говядина с гречкой и салатом",
    "Яловичина з гречкою й салатом",
    "Beef, buckwheat and salad",
    "l d",
    [
      [2, 140, "p"],
      [47, 150, "c"],
      [31, 100, "v"],
      [32, "1", "v"],
      [36, 8, "f"],
    ],
    "Говядину тушить 60 мин, подать с гречкой и салатом из огурца и помидора.|Яловичину тушкувати 60 хв, подати з гречкою й салатом з огірка та помідора.|Braise beef 60 min, serve with buckwheat and cucumber-tomato salad.",
  ],
  [
    "Борщ с говядиной",
    "Борщ з яловичиною",
    "Borscht with beef",
    "l d",
    [
      [2, 100, "p"],
      [158, 120, "v"],
      [63, 100, "v"],
      [23, 120, "c"],
      [62, 50, "v"],
      [300, 15, "v"],
      [58, 20, "f"],
    ],
    "Говядину варить 60 мин, добавить картофель и капусту, тушёную свёклу с морковью и пастой, 15 мин.|Яловичину варити 60 хв, додати картоплю й капусту, тушкований буряк з морквою й пастою, 15 хв.|Simmer beef 60 min, add potato and cabbage, then sautéed beet, carrot and paste, 15 min.",
  ],
  [
    "Говяжий гуляш с гречкой",
    "Яловичий гуляш з гречкою",
    "Beef goulash with buckwheat",
    "l d",
    [
      [2, 140, "p"],
      [47, 150, "c"],
      [64, 80, "v"],
      [300, 20, "v"],
      [159, 40, "v"],
      [36, 8, "f"],
    ],
    "Говядину с луком обжарить, добавить перец, пасту и воду, тушить 70 мин. С гречкой.|Яловичину з цибулею обсмажити, додати перець, пасту й воду, тушкувати 70 хв. З гречкою.|Brown beef with onion, add pepper, paste and water, braise 70 min. Serve with buckwheat.",
  ],
  [
    "Стейк из говядины с бататом",
    "Стейк з яловичини з бататом",
    "Beef steak with sweet potato",
    "l d",
    [
      [2, 160, "p"],
      [24, 200, "c"],
      [33, 120, "v"],
      [36, 5, "f"],
    ],
    "Батат запекать 30 мин, стейк жарить по 3–4 мин, брокколи — на пару 5 мин.|Батат запікати 30 хв, стейк смажити по 3–4 хв, броколі — на парі 5 хв.|Roast sweet potato 30 min, sear steak 3–4 min per side, steam broccoli 5 min.",
  ],
  [
    "Телятина с перловкой и грибами",
    "Телятина з перловкою і грибами",
    "Veal, barley and mushrooms",
    "l d",
    [
      [75, 160, "p"],
      [272, 150, "c"],
      [166, 100, "v"],
      [159, 40, "v"],
      [36, 8, "f"],
    ],
    "Телятину тушить 40 мин, добавить обжаренные грибы с луком. С перловкой.|Телятину тушкувати 40 хв, додати обсмажені гриби з цибулею. З перловкою.|Braise veal 40 min, add sautéed mushrooms and onion. Serve with barley.",
  ],
  [
    "Печень говяжья с гречкой",
    "Печінка яловича з гречкою",
    "Beef liver with buckwheat",
    "l d",
    [
      [82, 150, "p"],
      [47, 150, "c"],
      [159, 60, "v"],
      [36, 8, "f"],
    ],
    "Лук обжарить 5 мин, добавить печень, жарить 6 мин. С гречкой.|Цибулю обсмажити 5 хв, додати печінку, смажити 6 хв. З гречкою.|Fry onion 5 min, add liver, cook 6 min. Serve with buckwheat.",
  ],
  [
    "Свинина с картофелем",
    "Свинина з картоплею",
    "Pork, potatoes, sauerkraut",
    "l d",
    [
      [3, 150, "p"],
      [23, 200, "c"],
      [153, 100, "v"],
      [36, 5, "f"],
    ],
    "Вырезку запекать 25 мин при 200 °C, картофель отварить, подать с квашеной капустой.|Вирізку запікати 25 хв при 200 °C, картоплю відварити, подати з квашеною капустою.|Roast tenderloin 25 min at 200 °C, boil potatoes, serve with sauerkraut.",
  ],
  [
    "Фаршированный перец",
    "Фарширований перець",
    "Stuffed peppers",
    "l d",
    [
      [54, 120, "p"],
      [18, 40, "c"],
      [64, 200, "v"],
      [299, 100, "v"],
    ],
    "Фарш смешать с рисом, начинить перцы, тушить в томатах 40 мин.|Фарш змішати з рисом, начинити перці, тушкувати в томатах 40 хв.|Mix mince with rice, stuff peppers, simmer in tomatoes 40 min.",
  ],
  [
    "Паста болоньезе",
    "Паста болоньєзе",
    "Pasta bolognese",
    "l d",
    [
      [129, 70, "c"],
      [54, 120, "p"],
      [299, 150, "v"],
      [62, 30, "v"],
      [112, 10, "f"],
    ],
    "Фарш с морковью обжарить, добавить томаты, тушить 20 мин. Смешать со спагетти, пармезан.|Фарш з морквою обсмажити, додати томати, тушкувати 20 хв. Змішати зі спагеті, пармезан.|Brown mince with carrot, add tomatoes, simmer 20 min. Toss with spaghetti, add parmesan.",
  ],
  [
    "Чили кон карне",
    "Чилі кон карне",
    "Chili con carne",
    "l d",
    [
      [54, 120, "p"],
      [174, 120, "c"],
      [299, 150, "v"],
      [165, 50, "c"],
      [46, 120, "c"],
    ],
    "Фарш обжарить, добавить томаты, фасоль, кукурузу и специи, тушить 25 мин. С рисом.|Фарш обсмажити, додати томати, квасолю, кукурудзу й спеції, тушкувати 25 хв. З рисом.|Brown mince, add tomatoes, beans, corn and spices, simmer 25 min. Serve with rice.",
  ],
  [
    "Треска с рисом и брокколи",
    "Тріска з рисом і броколі",
    "Cod, rice and broccoli",
    "l d",
    [
      [5, 180, "p"],
      [127, 150, "c"],
      [33, 150, "v"],
      [36, 8, "f"],
    ],
    "Треску запекать 15 мин при 200 °C, брокколи — на пару 5 мин, подать с рисом.|Тріску запікати 15 хв при 200 °C, броколі — на парі 5 хв, подати з рисом.|Bake cod 15 min at 200 °C, steam broccoli 5 min, serve with rice.",
  ],
  [
    "Минтай на пару с картофелем",
    "Минтай на парі з картоплею",
    "Steamed pollock, potatoes",
    "l d",
    [
      [90, 200, "p"],
      [23, 200, "c"],
      [62, 80, "v"],
      [36, 8, "f"],
    ],
    "Минтай и морковь готовить на пару 15 мин, картофель отварить 20 мин, полить маслом.|Минтай і моркву готувати на парі 15 хв, картоплю відварити 20 хв, полити олією.|Steam pollock and carrot 15 min, boil potatoes 20 min, drizzle with oil.",
  ],
  [
    "Хек запечённый с кабачком",
    "Хек запечений з кабачком",
    "Baked hake with zucchini",
    "l d",
    [
      [91, 200, "p"],
      [23, 220, "c"],
      [65, 120, "v"],
      [36, 8, "f"],
    ],
    "Хек, кабачок и картофель дольками запекать 25 мин при 200 °C.|Хек, кабачок і картоплю часточками запікати 25 хв при 200 °C.|Roast hake, zucchini and potato wedges 25 min at 200 °C.",
  ],
  [
    "Лосось с киноа и спаржей",
    "Лосось з кіноа і спаржею",
    "Salmon, quinoa, asparagus",
    "l d",
    [
      [4, 150, "p"],
      [128, 150, "c"],
      [170, 120, "v"],
    ],
    "Лосось запекать 12 мин при 200 °C, спаржу — 8 мин рядом, подать с киноа.|Лосось запікати 12 хв при 200 °C, спаржу — 8 хв поруч, подати з кіноа.|Bake salmon 12 min at 200 °C with asparagus for the last 8 min, serve with quinoa.",
  ],
  [
    "Поке с тунцом",
    "Поке з тунцем",
    "Tuna poke bowl",
    "l d",
    [
      [239, 130, "p"],
      [269, 70, "c"],
      [31, 80, "v"],
      [35, 50, "f"],
      [176, 50, "p"],
      [207, 10, "v"],
    ],
    "Рис отварить и остудить, сверху тунец кубиками, огурец, авокадо, эдамаме, соус.|Рис відварити й остудити, зверху тунець кубиками, огірок, авокадо, едамаме, соус.|Cook and cool rice, top with cubed tuna, cucumber, avocado, edamame and soy sauce.",
  ],
  [
    "Поке с лососем",
    "Поке з лососем",
    "Salmon poke bowl",
    "l d",
    [
      [4, 120, "p"],
      [46, 150, "c"],
      [31, 80, "v"],
      [35, 40, "f"],
      [202, 5, "f"],
    ],
    "На рис выложить лосось кубиками, огурец и авокадо, посыпать кунжутом.|На рис викласти лосось кубиками, огірок і авокадо, посипати кунжутом.|Top rice with cubed salmon, cucumber and avocado, sprinkle sesame.",
  ],
  [
    "Креветки с рисовой лапшой",
    "Креветки з рисовою локшиною",
    "Shrimp rice noodles",
    "l d",
    [
      [55, 180, "p"],
      [280, 60, "c"],
      [64, 80, "v"],
      [295, 100, "v"],
      [207, 15, "v"],
      [36, 8, "f"],
    ],
    "Лапшу залить кипятком на 5 мин. Креветки и овощи обжарить 5 мин, добавить лапшу и соус.|Локшину залити окропом на 5 хв. Креветки й овочі обсмажити 5 хв, додати локшину й соус.|Soak noodles in boiling water 5 min. Stir-fry shrimp and veg 5 min, add noodles and sauce.",
  ],
  [
    "Рыба в фольге с овощами",
    "Риба у фользі з овочами",
    "Fish baked in foil",
    "l d",
    [
      [95, 200, "p"],
      [23, 200, "c"],
      [62, 60, "v"],
      [65, 100, "v"],
      [36, 8, "f"],
      [169, 10, "v"],
    ],
    "Рыбу и овощи завернуть в фольгу с маслом и зеленью, запекать 25 мин при 200 °C.|Рибу й овочі загорнути у фольгу з олією й зеленню, запікати 25 хв при 200 °C.|Wrap fish and veg in foil with oil and herbs, bake 25 min at 200 °C.",
  ],
  [
    "Форель с булгуром",
    "Форель з булгуром",
    "Trout with bulgur",
    "l d",
    [
      [93, 150, "p"],
      [50, 150, "c"],
      [32, "1", "v"],
      [157, 40, "v"],
      [36, 5, "f"],
    ],
    "Форель запекать 15 мин, подать с булгуром, рукколой и помидором.|Форель запікати 15 хв, подати з булгуром, руколою й помідором.|Bake trout 15 min, serve with bulgur, arugula and tomato.",
  ],
  [
    "Кальмары с рисом и перцем",
    "Кальмари з рисом і перцем",
    "Squid with rice and pepper",
    "l d",
    [
      [98, 180, "p"],
      [127, 150, "c"],
      [64, 80, "v"],
      [36, 8, "f"],
    ],
    "Кальмары нарезать кольцами, обжарить с перцем 3 мин — не дольше, станут жёсткими. С рисом.|Кальмари нарізати кільцями, обсмажити з перцем 3 хв — не довше, стануть жорсткими. З рисом.|Slice squid into rings, stir-fry with pepper 3 min — no longer or it toughens. Serve with rice.",
  ],
  [
    "Мидии с пастой и томатами",
    "Мідії з пастою і томатами",
    "Mussels pasta",
    "l d",
    [
      [99, 200, "p"],
      [129, 70, "c"],
      [299, 150, "v"],
      [160, "1", "v"],
      [36, 8, "f"],
    ],
    "Чеснок обжарить 1 мин, добавить томаты и мидии, 7 мин. Смешать со спагетти.|Часник обсмажити 1 хв, додати томати й мідії, 7 хв. Змішати зі спагеті.|Fry garlic 1 min, add tomatoes and mussels, 7 min. Toss with spaghetti.",
  ],
  [
    "Уха",
    "Юшка",
    "Fish soup (ukha)",
    "l d",
    [
      [95, 150, "p"],
      [23, 150, "c"],
      [62, 50, "v"],
      [159, 30, "v"],
      [169, 10, "v"],
    ],
    "Картофель, морковь и лук варить 10 мин, добавить рыбу кусками, ещё 10 мин, зелень.|Картоплю, моркву й цибулю варити 10 хв, додати рибу шматками, ще 10 хв, зелень.|Simmer potato, carrot and onion 10 min, add fish pieces, 10 min more, add herbs.",
  ],
  [
    "Нисуаз с тунцом",
    "Нісуаз з тунцем",
    "Tuna niçoise",
    "l d",
    [
      [6, 120, "p"],
      [51, 150, "c"],
      [7, "1", "p"],
      [163, 100, "v"],
      [301, 20, "f"],
      [34, 50, "v"],
    ],
    "Фасоль отварить 5 мин, яйцо 9 мин. Выложить с картофелем, тунцом, оливками и салатом.|Квасолю відварити 5 хв, яйце 9 хв. Викласти з картоплею, тунцем, оливками й салатом.|Boil beans 5 min and egg 9 min. Arrange with potato, tuna, olives and lettuce.",
  ],
  [
    "Скумбрия с картофелем",
    "Скумбрія з картоплею",
    "Mackerel with potatoes",
    "l d",
    [
      [56, 130, "p"],
      [23, 200, "c"],
      [34, 60, "v"],
      [31, 100, "v"],
    ],
    "Скумбрию запекать 20 мин при 200 °C, картофель отварить, подать с салатом.|Скумбрію запікати 20 хв при 200 °C, картоплю відварити, подати з салатом.|Bake mackerel 20 min at 200 °C, boil potatoes, serve with salad.",
  ],
  [
    "Тилапия с кускусом",
    "Тилапія з кускусом",
    "Tilapia with couscous",
    "l d",
    [
      [92, 180, "p"],
      [275, 150, "c"],
      [65, 120, "v"],
      [36, 5, "f"],
    ],
    "Тилапию и кабачок обжарить по 4 мин, кускус залить кипятком на 5 мин.|Тилапію й кабачок обсмажити по 4 хв, кускус залити окропом на 5 хв.|Pan-fry tilapia and zucchini 4 min per side, soak couscous in boiling water 5 min.",
  ],
  [
    "Дорадо с овощами гриль",
    "Дорадо з овочами гриль",
    "Sea bream with grilled veg",
    "l d",
    [
      [96, 200, "p"],
      [23, 180, "c"],
      [161, 100, "v"],
      [64, 80, "v"],
      [36, 8, "f"],
    ],
    "Дорадо и овощи запекать 25 мин при 200 °C, сбрызнуть маслом.|Дорадо й овочі запікати 25 хв при 200 °C, збризнути олією.|Roast sea bream and veg 25 min at 200 °C, drizzle with oil.",
  ],
  [
    "Пангасиус с рисом",
    "Пангасіус з рисом",
    "Pangasius with rice",
    "l d",
    [
      [240, 200, "p"],
      [269, 70, "c"],
      [62, 60, "v"],
      [163, 80, "v"],
      [36, 5, "f"],
    ],
    "Рыбу запекать 15 мин, овощи — на пару 7 мин, рис отварить.|Рибу запікати 15 хв, овочі — на парі 7 хв, рис відварити.|Bake fish 15 min, steam veg 7 min, cook rice.",
  ],
  [
    "Камбала со шпинатом",
    "Камбала зі шпинатом",
    "Flounder with spinach",
    "l d",
    [
      [241, 200, "p"],
      [23, 200, "c"],
      [156, 80, "v"],
      [36, 8, "f"],
    ],
    "Камбалу обжарить по 3 мин, шпинат прогреть 1 мин, картофель отварить.|Камбалу обсмажити по 3 хв, шпинат прогріти 1 хв, картоплю відварити.|Pan-fry flounder 3 min per side, wilt spinach 1 min, boil potatoes.",
  ],
  [
    "Морской окунь с киноа",
    "Морський окунь з кіноа",
    "Sea bass with quinoa",
    "l d",
    [
      [242, 180, "p"],
      [128, 150, "c"],
      [65, 120, "v"],
      [36, 8, "f"],
    ],
    "Окуня запекать 15 мин при 200 °C с кабачком, подать с киноа.|Окуня запікати 15 хв при 200 °C з кабачком, подати з кіноа.|Bake sea bass with zucchini 15 min at 200 °C, serve with quinoa.",
  ],
  [
    "Осьминог с картофелем",
    "Восьминіг з картоплею",
    "Octopus with potatoes",
    "l d",
    [
      [247, 180, "p"],
      [23, 200, "c"],
      [157, 40, "v"],
      [36, 10, "f"],
    ],
    "Осьминога варить 50 мин, затем обжарить 3 мин. Подать с картофелем и рукколой.|Восьминога варити 50 хв, потім обсмажити 3 хв. Подати з картоплею й руколою.|Simmer octopus 50 min, then sear 3 min. Serve with potatoes and arugula.",
  ],
  [
    "Карп запечённый",
    "Короп запечений",
    "Baked carp",
    "l d",
    [
      [243, 180, "p"],
      [23, 200, "c"],
      [159, 40, "v"],
      [62, 50, "v"],
    ],
    "Карпа с овощами и картофелем запекать 35 мин при 190 °C.|Коропа з овочами й картоплею запікати 35 хв при 190 °C.|Bake carp with veg and potatoes 35 min at 190 °C.",
  ],
  [
    "Сельдь с картофелем",
    "Оселедець з картоплею",
    "Herring with potatoes",
    "l d",
    [
      [94, 100, "p"],
      [51, 200, "c"],
      [159, 30, "v"],
      [31, 80, "v"],
    ],
    "Картофель отварить, подать с сельдью, луком и огурцом.|Картоплю відварити, подати з оселедцем, цибулею й огірком.|Boil potatoes, serve with herring, onion and cucumber.",
  ],
  [
    "Гребешки с фунчозой",
    "Гребінці з фунчозою",
    "Scallops with glass noodles",
    "l d",
    [
      [248, 180, "p"],
      [281, 60, "c"],
      [292, 100, "v"],
      [207, 10, "v"],
      [36, 8, "f"],
    ],
    "Фунчозу залить кипятком на 5 мин. Гребешки обжарить по 1,5 мин, капусту — 2 мин, всё смешать.|Фунчозу залити окропом на 5 хв. Гребінці обсмажити по 1,5 хв, капусту — 2 хв, усе змішати.|Soak noodles 5 min. Sear scallops 1.5 min per side, cabbage 2 min, toss together.",
  ],
  [
    "Карри из нута с рисом",
    "Карі з нуту з рисом",
    "Chickpea curry with rice",
    "l d",
    [
      [172, 180, "p"],
      [126, 60, "c"],
      [156, 80, "v"],
      [299, 120, "v"],
      [264, 80, "v"],
      [36, 5, "f"],
    ],
    "Нут тушить с томатами, молоком и карри 15 мин, добавить шпинат. С рисом.|Нут тушкувати з томатами, молоком і карі 15 хв, додати шпинат. З рисом.|Simmer chickpeas with tomatoes, milk and curry 15 min, add spinach. Serve with rice.",
  ],
  [
    "Тофу вок с рисом",
    "Тофу вок з рисом",
    "Tofu stir-fry with rice",
    "l d",
    [
      [44, 200, "p"],
      [269, 70, "c"],
      [33, 120, "v"],
      [64, 80, "v"],
      [207, 15, "v"],
      [36, 8, "f"],
    ],
    "Тофу обжарить до корочки 6 мин, добавить овощи на 5 мин и соус. С рисом.|Тофу обсмажити до скоринки 6 хв, додати овочі на 5 хв і соус. З рисом.|Fry tofu until golden 6 min, add veg 5 min and sauce. Serve with rice.",
  ],
  [
    "Темпе с киноа и овощами",
    "Темпе з кіноа й овочами",
    "Tempeh with quinoa",
    "l d",
    [
      [250, 130, "p"],
      [128, 150, "c"],
      [156, 60, "v"],
      [62, 60, "v"],
      [36, 5, "f"],
    ],
    "Темпе нарезать, обжарить по 3 мин, добавить морковь и шпинат. С киноа.|Темпе нарізати, обсмажити по 3 хв, додати моркву й шпинат. З кіноа.|Slice tempeh, fry 3 min per side, add carrot and spinach. Serve with quinoa.",
  ],
  [
    "Боул с хумусом и киноа",
    "Боул з хумусом і кіноа",
    "Hummus quinoa bowl",
    "l d",
    [
      [172, 100, "p"],
      [175, 60, "f"],
      [128, 120, "c"],
      [31, 80, "v"],
      [32, "1", "v"],
      [156, 40, "v"],
    ],
    "В миску выложить киноа, нут, овощи, сверху хумус.|У миску викласти кіноа, нут, овочі, зверху хумус.|Layer quinoa, chickpeas and veg in a bowl, top with hummus.",
  ],
  [
    "Шакшука",
    "Шакшука",
    "Shakshuka",
    "b l d",
    [
      [7, "3", "p"],
      [299, 200, "v"],
      [64, 80, "v"],
      [159, 40, "v"],
      [285, "1", "c"],
      [36, 5, "f"],
    ],
    "Лук и перец обжарить 5 мин, добавить томаты на 10 мин, разбить яйца, под крышкой 6 мин.|Цибулю й перець обсмажити 5 хв, додати томати на 10 хв, розбити яйця, під кришкою 6 хв.|Sauté onion and pepper 5 min, add tomatoes 10 min, crack in eggs, cover 6 min.",
  ],
  [
    "Фриттата с овощами",
    "Фритата з овочами",
    "Vegetable frittata",
    "b l d",
    [
      [7, "3", "p"],
      [65, 100, "v"],
      [64, 60, "v"],
      [59, 30, "f"],
      [51, 120, "c"],
    ],
    "Овощи и картофель обжарить 5 мин, залить яйцами, посыпать сыром, запечь 12 мин.|Овочі й картоплю обсмажити 5 хв, залити яйцями, посипати сиром, запекти 12 хв.|Sauté veg and potato 5 min, pour in eggs, add cheese, bake 12 min.",
  ],
  [
    "Овощное рагу с индейкой",
    "Овочеве рагу з індичкою",
    "Turkey vegetable stew",
    "l d",
    [
      [1, 150, "p"],
      [65, 150, "v"],
      [161, 100, "v"],
      [64, 80, "v"],
      [23, 150, "c"],
      [36, 8, "f"],
    ],
    "Всё нарезать кубиками, тушить под крышкой 30 мин.|Усе нарізати кубиками, тушкувати під кришкою 30 хв.|Dice everything, braise covered 30 min.",
  ],
  [
    "Маш с овощами и рисом",
    "Маш з овочами й рисом",
    "Mung beans with veg and rice",
    "l d",
    [
      [310, 60, "p"],
      [18, 40, "c"],
      [62, 60, "v"],
      [64, 60, "v"],
      [36, 8, "f"],
    ],
    "Маш варить 30 мин, добавить рис и овощи, ещё 15 мин.|Маш варити 30 хв, додати рис і овочі, ще 15 хв.|Simmer mung beans 30 min, add rice and veg, 15 min more.",
  ],
  [
    "Паста из нута с овощами",
    "Паста з нуту з овочами",
    "Chickpea pasta with veg",
    "l d",
    [
      [279, 80, "c"],
      [65, 120, "v"],
      [298, "6", "v"],
      [36, 8, "f"],
      [112, 10, "f"],
    ],
    "Пасту отварить 7 мин, овощи обжарить 5 мин, смешать, посыпать пармезаном.|Пасту відварити 7 хв, овочі обсмажити 5 хв, змішати, посипати пармезаном.|Boil pasta 7 min, sauté veg 5 min, toss, top with parmesan.",
  ],
  [
    "Фасоль с овощами и яйцом",
    "Квасоля з овочами і яйцем",
    "Beans with veg and egg",
    "l d",
    [
      [307, 150, "c"],
      [7, "2", "p"],
      [299, 120, "v"],
      [156, 50, "v"],
      [36, 5, "f"],
    ],
    "Фасоль тушить в томатах 10 мин, добавить шпинат, сверху яйца пашот.|Квасолю тушкувати в томатах 10 хв, додати шпинат, зверху яйця пашот.|Simmer beans in tomatoes 10 min, add spinach, top with poached eggs.",
  ],
  [
    "Гречка с грибами и яйцом",
    "Гречка з грибами і яйцем",
    "Buckwheat, mushrooms, egg",
    "l d",
    [
      [47, 180, "c"],
      [304, 120, "v"],
      [7, "2", "p"],
      [159, 30, "v"],
      [36, 8, "f"],
    ],
    "Грибы с луком обжарить 8 мин, смешать с гречкой, подать с яйцами.|Гриби з цибулею обсмажити 8 хв, змішати з гречкою, подати з яйцями.|Fry mushrooms and onion 8 min, mix with buckwheat, serve with eggs.",
  ],
  [
    "Сырники запечённые с ягодами",
    "Сирники запечені з ягодами",
    "Baked syrniki with berries",
    "b s",
    [
      [253, 200, "p"],
      [7, "1", "p"],
      [288, 30, "c"],
      [319, 100, "c"],
    ],
    "Творог, яйцо и муку смешать, выложить в формочки, запекать 20 мин при 180 °C. С ягодами.|Сир, яйце й борошно змішати, викласти у формочки, запікати 20 хв при 180 °C. З ягодами.|Mix cottage cheese, egg and flour, fill moulds, bake 20 min at 180 °C. Serve with berries.",
  ],
  [
    "Курица с рисом и морковью",
    "Курка з рисом і морквою",
    "Chicken, rice and carrot",
    "l d",
    [
      [0, 150, "p"],
      [46, 160, "c"],
      [62, 100, "v"],
      [36, 8, "f"],
    ],
    "Курицу и морковь готовить на пару 20 мин, подать с рисом, полить маслом.|Курку й моркву готувати на парі 20 хв, подати з рисом, полити олією.|Steam chicken and carrot 20 min, serve with rice, drizzle with oil.",
  ],
  [
    "Индейка с картофелем на пару",
    "Індичка з картоплею на парі",
    "Steamed turkey and potatoes",
    "l d",
    [
      [1, 150, "p"],
      [23, 200, "c"],
      [65, 120, "v"],
      [36, 8, "f"],
    ],
    "Индейку, картофель и кабачок готовить на пару 25 мин, полить маслом.|Індичку, картоплю й кабачок готувати на парі 25 хв, полити олією.|Steam turkey, potatoes and zucchini 25 min, drizzle with oil.",
  ],
  [
    "Лосось с картофелем и шпинатом",
    "Лосось з картоплею і шпинатом",
    "Salmon, potatoes, spinach",
    "l d",
    [
      [4, 140, "p"],
      [23, 200, "c"],
      [156, 80, "v"],
    ],
    "Лосось запекать 12 мин, картофель отварить, шпинат прогреть 1 мин.|Лосось запікати 12 хв, картоплю відварити, шпинат прогріти 1 хв.|Bake salmon 12 min, boil potatoes, wilt spinach 1 min.",
  ],
  [
    "Треска с полентой",
    "Тріска з полентою",
    "Cod with polenta",
    "l d",
    [
      [5, 200, "p"],
      [274, 200, "c"],
      [163, 100, "v"],
      [36, 8, "f"],
    ],
    "Треску запекать 15 мин, фасоль отварить 5 мин, подать с полентой.|Тріску запікати 15 хв, квасолю відварити 5 хв, подати з полентою.|Bake cod 15 min, boil green beans 5 min, serve with polenta.",
  ],
  [
    "Яйца с картофелем и огурцом",
    "Яйця з картоплею й огірком",
    "Eggs, potatoes and cucumber",
    "b l d",
    [
      [7, "3", "p"],
      [51, 180, "c"],
      [31, 120, "v"],
      [36, 5, "f"],
    ],
    "Картофель и яйца отварить, нарезать с огурцом, заправить маслом.|Картоплю й яйця відварити, нарізати з огірком, заправити олією.|Boil potatoes and eggs, slice with cucumber, dress with oil.",
  ],
  [
    "Курица с киноа и кабачком",
    "Курка з кіноа й кабачком",
    "Chicken, quinoa, zucchini",
    "l d",
    [
      [0, 150, "p"],
      [128, 150, "c"],
      [65, 150, "v"],
      [36, 8, "f"],
    ],
    "Курицу и кабачок обжарить по 5 мин, подать с киноа.|Курку й кабачок обсмажити по 5 хв, подати з кіноа.|Pan-fry chicken and zucchini 5 min per side, serve with quinoa.",
  ],
  [
    "Говядина с рисом и перцем",
    "Яловичина з рисом і перцем",
    "Beef, rice and pepper",
    "l d",
    [
      [2, 140, "p"],
      [46, 160, "c"],
      [64, 100, "v"],
      [36, 8, "f"],
    ],
    "Говядину тонко нарезать, обжарить с перцем 6 мин, подать с рисом.|Яловичину тонко нарізати, обсмажити з перцем 6 хв, подати з рисом.|Thinly slice beef, stir-fry with pepper 6 min, serve with rice.",
  ],
  [
    "Минтай с рисом и огурцом",
    "Минтай з рисом і огірком",
    "Pollock, rice and cucumber",
    "l d",
    [
      [90, 200, "p"],
      [46, 160, "c"],
      [31, 120, "v"],
      [36, 8, "f"],
    ],
    "Минтай запекать 15 мин при 200 °C, подать с рисом и огурцом.|Минтай запікати 15 хв при 200 °C, подати з рисом і огірком.|Bake pollock 15 min at 200 °C, serve with rice and cucumber.",
  ],
  [
    "Кефир с отрубями и черникой",
    "Кефір з висівками й чорницею",
    "Kefir, oat bran, blueberries",
    "s b",
    [
      [13, 250, "p"],
      [276, 20, "c"],
      [29, 80, "c"],
    ],
    "Отруби залить кефиром на 10 мин, сверху черника.|Висівки залити кефіром на 10 хв, зверху чорниця.|Soak oat bran in kefir 10 min, top with blueberries.",
  ],
  [
    "Хлебцы с творогом и зеленью",
    "Хлібці з сиром і зеленню",
    "Crispbread with herb curd",
    "s",
    [
      [26, "2", "c"],
      [9, 120, "p"],
      [169, 10, "v"],
      [31, 80, "v"],
    ],
    "Творог смешать с рубленой зеленью, намазать на хлебцы, сверху огурец.|Сир змішати з рубаною зеленню, намастити на хлібці, зверху огірок.|Mix curd with chopped herbs, spread on crispbread, top with cucumber.",
  ],
  [
    "Эдамаме с рисовыми хлебцами",
    "Едамаме з рисовими хлібцями",
    "Edamame and rice cakes",
    "s",
    [
      [176, 150, "p"],
      [137, "2", "c"],
    ],
    "Эдамаме отварить 4 мин в подсоленной воде.|Едамаме відварити 4 хв у підсоленій воді.|Boil edamame 4 min in salted water.",
  ],
  [
    "Ролл из лаваша с индейкой",
    "Рол з лаваша з індичкою",
    "Turkey lavash wrap",
    "s l",
    [
      [134, 50, "c"],
      [235, 80, "p"],
      [34, 30, "v"],
      [31, 60, "v"],
      [256, 30, "v"],
    ],
    "Лаваш смазать йогуртом, выложить индейку и овощи, свернуть.|Лаваш змастити йогуртом, викласти індичку й овочі, згорнути.|Spread yogurt on lavash, add turkey and veg, roll up.",
  ],
  [
    "Ягодный смузи с йогуртом",
    "Ягідний смузі з йогуртом",
    "Berry yogurt smoothie",
    "s b",
    [
      [319, 150, "c"],
      [27, "1", "c"],
      [11, 150, "p"],
      [201, 10, "f"],
    ],
    "Всё взбить блендером до однородности.|Усе збити блендером до однорідності.|Blend everything until smooth.",
  ],
  [
    "Скир с курагой и миндалём",
    "Скір з курагою й мигдалем",
    "Skyr, dried apricots, almonds",
    "s",
    [
      [118, 150, "p"],
      [194, 30, "c"],
      [38, 20, "f"],
    ],
    "Курагу нарезать, смешать со скиром, сверху миндаль.|Курагу нарізати, змішати зі скіром, зверху мигдаль.|Chop apricots, stir into skyr, top with almonds.",
  ],
  [
    "Творог с какао и бананом",
    "Сир з какао й бананом",
    "Cocoa cottage cheese, banana",
    "s",
    [
      [10, 200, "p"],
      [332, 10, "c"],
      [27, "1", "c"],
    ],
    "Творог взбить с какао, сверху банан.|Сир збити з какао, зверху банан.|Whip cottage cheese with cocoa, top with banana.",
  ],
  [
    "Груша с моцареллой",
    "Груша з моцарелою",
    "Pear with mozzarella",
    "s",
    [
      [59, 60, "p"],
      [66, "1", "c"],
      [39, 10, "f"],
    ],
    "Грушу и моцареллу нарезать, посыпать орехами.|Грушу й моцарелу нарізати, посипати горіхами.|Slice pear and mozzarella, sprinkle with walnuts.",
  ],
  [
    "Йогурт с киви и чиа",
    "Йогурт з ківі й чіа",
    "Yogurt with kiwi and chia",
    "s b",
    [
      [11, 200, "p"],
      [177, "2", "c"],
      [71, 10, "f"],
    ],
    "Киви нарезать, выложить на йогурт, посыпать чиа.|Ківі нарізати, викласти на йогурт, посипати чіа.|Slice kiwis onto yogurt, sprinkle with chia.",
  ],
  [
    "Кефир с черносливом",
    "Кефір з чорносливом",
    "Kefir with prunes",
    "s",
    [
      [13, 250, "p"],
      [195, 30, "c"],
    ],
    "Чернослив нарезать, подать с кефиром.|Чорнослив нарізати, подати з кефіром.|Chop prunes, serve with kefir.",
  ],
  [
    "Рисовый пудинг на миндальном",
    "Рисовий пудинг на мигдальному",
    "Almond milk rice pudding",
    "s b",
    [
      [18, 40, "c"],
      [107, 250, "v"],
      [67, 100, "c"],
      [251, 20, "p"],
    ],
    "Рис варить в молоке 20 мин, вмешать протеин, остудить, подать с клубникой.|Рис варити в молоці 20 хв, вмішати протеїн, остудити, подати з полуницею.|Simmer rice in milk 20 min, stir in protein, cool, serve with strawberries.",
  ],
  [
    "Тунец на гречневых хлебцах",
    "Тунець на гречаних хлібцях",
    "Tuna on buckwheat crispbread",
    "s",
    [
      [6, 100, "p"],
      [283, "3", "c"],
      [31, 80, "v"],
      [36, 5, "f"],
    ],
    "Тунец размять с маслом, выложить на хлебцы, сверху огурец.|Тунець розім’яти з олією, викласти на хлібці, зверху огірок.|Mash tuna with oil, spread on crispbread, top with cucumber.",
  ],
  [
    "Киви с творогом и миндалём",
    "Ківі з сиром і мигдалем",
    "Kiwi, cottage cheese, almonds",
    "s",
    [
      [9, 150, "p"],
      [177, "2", "c"],
      [38, 15, "f"],
    ],
    "Киви нарезать, подать с творогом и миндалём.|Ківі нарізати, подати з сиром і мигдалем.|Slice kiwis, serve with cottage cheese and almonds.",
  ],
  [
    "Безлактозный йогурт с ягодами",
    "Безлактозний йогурт з ягодами",
    "Lactose-free yogurt, berries",
    "s b",
    [
      [263, 200, "p"],
      [29, 100, "c"],
      [200, 10, "f"],
    ],
    "Йогурт выложить в миску, сверху черника и семечки.|Йогурт викласти в миску, зверху чорниця й насіння.|Spoon yogurt into a bowl, top with blueberries and seeds.",
  ],
  [
    "Яйца с морковными палочками",
    "Яйця з морквяними паличками",
    "Eggs with carrot sticks",
    "s",
    [
      [7, "2", "p"],
      [62, "1", "v"],
      [137, "2", "c"],
    ],
    "Яйца сварить 9 мин, морковь нарезать палочками.|Яйця зварити 9 хв, моркву нарізати паличками.|Boil eggs 9 min, cut carrot into sticks.",
  ],
  [
    "Банан с миндальной пастой",
    "Банан з мигдальною пастою",
    "Banana with almond butter",
    "s",
    [
      [27, "1", "c"],
      [325, 15, "f"],
      [251, 25, "p"],
      [107, 200, "v"],
    ],
    "Протеин размешать в молоке, банан намазать пастой.|Протеїн розмішати в молоці, банан намастити пастою.|Shake protein into milk, spread almond butter on banana.",
  ],
  [
    "Апельсин и сыр",
    "Апельсин і сир",
    "Orange and cheese",
    "s",
    [
      [30, "1", "c"],
      [257, 60, "p"],
    ],
    "Апельсин очистить, сыр нарезать кубиками.|Апельсин очистити, сир нарізати кубиками.|Peel the orange, cube the cheese.",
  ],
];
function Uh(t, e) {
  e = e || o._calc || {};
  const n = Ol(e),
    s = Math.min(6, Math.max(2, +e.mn || 4)),
    i = e.eq !== !1,
    l = Q === "uk" ? 1 : Q === "en" ? 2 : 0,
    r =
      s === 2
        ? ["b", "d"]
        : s === 3
          ? ["b", "l", "d"]
          : s === 4
            ? ["b", "l", "s", "d"]
            : s === 5
              ? ["b", "s", "l", "s", "d"]
              : ["b", "s", "l", "s", "d", "s"],
    c = i
      ? r.map(() => 1 / s)
      : (() => {
          const x = { b: 0.25, l: 0.32, d: 0.27, s: 0.12 },
            M = r.map(j => x[j]),
            _ = M.reduce((j, N) => j + N, 0);
          return M.map(j => j / _);
        })(),
    p = e.only instanceof Set ? e.only : null,
    d = (x, M) => !p || p.has(x) || M === "v" || x === 36,
    u = x => x[4].every(([M, , _]) => (!n.has(M) || _ === "v") && d(M, _)) && (!p || x[4].some(([M, , _]) => _ !== "v" && p.has(M))),
    h = x => {
      let M = Qo.filter(_ => _[3].split(" ").includes(x) && u(_));
      return (
        M.length ||
          (M = Qo.filter(_ => u(_) && (x === "s" ? _[3].includes("b") : x === "b" ? _[3].includes("s") || _[3].includes("d") : !0))),
        M.length || (M = Qo.filter(u)),
        M
      );
    },
    m = { p: t.p || (t.k * 0.3) / 4, f: t.f || (t.k * 0.25) / 9, c: t.c || (t.k * 0.45) / 4 },
    f = { p: 3, f: 4, c: 5 },
    b = [],
    v = {};
  for (let x = 0; x < 7; x++) {
    const M = [],
      _ = new Set();
    r.forEach((S, L) => {
      const J = h(S);
      if (!J.length) return;
      let $ = null;
      for (let O = 0; O < J.length; O++) {
        const X = J[(x * 3 + L * 5 + O + (v[S] || 0)) % J.length];
        if (!_.has(X[0])) {
          $ = X;
          break;
        }
      }
      if (!$) {
        const O = Qo.filter(X => u(X) && !_.has(X[0]) && (S === "s" || !X[3].split(" ").every(Ct => Ct === "s")));
        O.length && ($ = O[(x + L) % O.length]);
      }
      (($ = $ || J[0]), _.add($[0]), (v[S] = (v[S] || 0) + 1));
      const it = $[4]
          .filter(([O, , X]) => !n.has(O) && (!p || p.has(O) || O === 36 || (X === "v" && !e.onlyStrict)))
          .map(([O, X, Ct]) => ({ it: ro(O, X), r: Ct, n: O })),
        vt = t.k * c[L],
        Ht = it.reduce((O, X) => O + gnF(X.it).k, 0) || 1,
        P = it.filter(O => O.r === "v").reduce((O, X) => O + gnF(X.it).k, 0),
        C = Math.min(2.6, Math.max(0.45, (vt - P) / Math.max(1, Ht - P)));
      for (const O of it)
        if (O.r !== "v") {
          const X = [27, 28, 66, 25, 26].includes(O.n) ? Math.min(C, 1.5) : C,
            Ct = CAPF(O.n),
            Tt = Math.min(Ct, O.it[1] * X);
          (O.it[6] && (O.it[6] *= Tt / O.it[1]), (O.it[1] = Tt));
        }
      const T = String($[5] || "").split("|")[l] || "";
      M.push({ n: String($[l]).slice(0, 30), r: T.slice(0, 160), _x: it });
    });
    const j = [];
    M.forEach(S =>
      S._x.forEach(L => {
        ((L.b = L.it[1]), j.push(L));
      }),
    );
    const N = S => [27, 28, 66, 23, 24, 51, 7, 8, 25, 26].includes(S),
      U = () => {
        for (let S = 0; S < 40; S++) {
          const L = { p: 0, f: 0, c: 0 };
          for (const $ of j) if (!VgV($.it)) for (const it of ["p", "f", "c"]) L[it] += ($.it[1] * $.it[f[it]]) / 100;
          const J = {};
          for (const $ of ["p", "f", "c"]) J[$] = m[$] / Math.max(1, L[$]);
          if (Math.max(...["p", "f", "c"].map($ => Math.abs(J[$] - 1))) < 0.02) break;
          for (const $ of j) {
            if ($.r === "v") continue;
            const it = { p: 4 * $.it[3], f: 9 * $.it[4], c: 4 * $.it[5] },
              vt = it.p + it.f + it.c || 1;
            let Ht = 0;
            for (const F of ["p", "f", "c"]) Ht += (it[F] / vt) * Math.log(J[F]);
            const P = Math.exp(Ht * 0.7),
              C = CAPF($.n),
              T = pe[$.n] && pe[$.n][7],
              O = T && N($.n) ? T * ([25, 26].includes($.n) ? 4 : [7, 8].includes($.n) ? 5 : 2) : 1e9,
              X = $.b * (N($.n) || $.r === "p" ? 0.6 : 0.45),
              Ct = Math.min(C, O, $.b * (N($.n) ? 1.6 : 2.4)),
              Tt = Math.min(Ct, Math.max(X, $.it[1] * P));
            ($.it[6] && ($.it[6] *= Tt / $.it[1]), ($.it[1] = Tt));
          }
        }
      };
    U();
    const D = {
      b: [
        [27, "1"],
        [25, "2"],
        [38, 25],
        [137, "2"],
        [28, "1"],
        [193, "3"],
      ],
      s: [
        [27, "1"],
        [38, 25],
        [66, "1"],
        [137, "2"],
        [193, "3"],
      ],
      l: [
        [25, "2"],
        [46, 150],
        [28, "1"],
        [133, "2"],
        [66, "1"],
        [39, 20],
      ],
      d: [
        [25, "2"],
        [46, 150],
        [66, "1"],
        [133, "2"],
        [28, "1"],
        [38, 20],
      ],
    };
    for (let S = 0; S < 10 && !(j.reduce((C, T) => C + gnF(T.it).k, 0) >= t.k * 0.95); S++) {
      let J = -1,
        $ = 1e9;
      if (
        (M.forEach((C, T) => {
          const O = (C._x.reduce((X, Ct) => X + gnF(Ct.it).k, 0) / c[T]) * (1 + (C._s || 0) * 0.35);
          O < $ && (($ = O), (J = T));
        }),
        J < 0)
      )
        break;
      const it = M[J],
        vt = new Set(it._x.map(C => C.n)),
        Ht =
          (it._s || 0) < 3 &&
          (D[r[J]] || D.l).find(
            ([C]) =>
              !n.has(C) &&
              (!p || p.has(C)) &&
              !vt.has(C) &&
              !(C === 46 && [17, 18, 19, 20, 23, 24, 46, 47, 48, 51, 126, 127].some(T => vt.has(T))),
          );
      if (!Ht) {
        it._s = (it._s || 0) + 9;
        continue;
      }
      const P = { it: ro(Ht[0], Ht[1]), r: co(Ht[0]) === "f" ? "f" : "c", n: Ht[0] };
      ((P.b = P.it[1]), it._x.push(P), j.push(P), (it._s = (it._s || 0) + 1), U());
    }
    for (const S of j) {
      const L = S.it,
        J = pe[S.n] || [];
      if (L[6]) {
        const $ = S.r === "v" || (J[7] >= 120 && S.r !== "p");
        ((L[6] = $ ? Math.max(0.5, Math.round(L[6] * 2) / 2) : Math.max(1, Math.round(L[6]))), (L[1] = L[6] * L[7]));
      } else L[1] = S.n === 36 || S.n === 37 || S.n === 41 ? Math.max(3, Math.round(L[1])) : Math.max(5, Math.round(L[1] / 5) * 5);
    }
    b.push(M.map(S => ({ n: S.n, r: S.r, i: S._x.map(L => L.it) })));
  }
  return b;
}
function Kh(t, e) {
  e = e || o._calc || {};
  const n = Uh(t, e);
  return n.every(s => s.length === Math.min(6, Math.max(2, +e.mn || 4)))
    ? n
    : e.eq !== !1
      ? ud(t, zh(e), { n: +e.mn || 4, eq: !0 })
      : Gh(t, e);
}
function Gh(t, e) {
  const n = co,
    s = Ol(e || o._calc || {}),
    i = ((e || o._calc || {}).gi || []).some(x => x !== "const"),
    l = i ? ["b", "s", "l", "s2", "d"] : ["b", "l", "s", "d"],
    r = i ? { b: 0.22, s: 0.13, l: 0.3, s2: 0.13, d: 0.22 } : { b: 0.25, l: 0.35, s: 0.15, d: 0.25 },
    c = {};
  l.forEach((u, h) => (c[u] = a("Приём") + " " + (h + 1)));
  const p = (u, h) => {
      if (!u.length) return [];
      const m = u.map(([v, x]) => ro(v, x)),
        f = $a(m.map(gnF)).k || 1,
        b = Math.min(2.5, Math.max(0.5, h / f));
      return u.map(([v, x]) => {
        const M = co(v) === "v" ? Math.min(b, 1.2) : b;
        if (typeof x == "string") return ro(v, String(Math.max(1, Math.round(+x * M))));
        const _ = v === 36 || v === 37 || v === 41 ? Math.max(3, Math.round(x * M)) : Math.max(5, Math.round((x * M) / 5) * 5);
        return ro(v, _);
      });
    },
    d = [];
  for (let u = 0; u < 7; u++) {
    const h = { b: qa.b[u % 3], l: qa.l[u % 4], s: qa.s[u % 4], s2: qa.s[(u + 2) % 4], d: qa.d[(u + 1) % 4] },
      m = l.map(x => ({ n: c[x], i: p($h(h[x], s, x !== "l" && x !== "d"), t.k * r[x]) })).filter(x => x.i.length),
      f = { p: t.p || (t.k * 0.3) / 4, f: t.f || (t.k * 0.25) / 9, c: t.c || (t.k * 0.45) / 4 },
      b = [];
    m.forEach(x => x.i.forEach(M => b.push({ it: M, n: pe.findIndex(_ => _[hn] === M[0]) })));
    const v = { p: 3, f: 4, c: 5 };
    for (let x = 0; x < 5; x++)
      for (const M of ["p", "f", "c"]) {
        const _ = b.filter(D => n(D.n) === M),
          j = b.reduce((D, S) => D + (VgV(S.it) ? 0 : (S.it[1] * S.it[v[M]]) / 100), 0),
          N = _.reduce((D, S) => D + (S.it[1] * S.it[v[M]]) / 100, 0);
        if (N < 1) continue;
        const U = Math.min(2.5, Math.max(0.4, (f[M] - (j - N)) / N));
        for (const D of _) ((D.it[1] *= U), D.it[6] && (D.it[6] *= U));
      }
    for (const x of b) {
      const M = x.it,
        _ = pe[x.n] || [];
      if ((!M[6] && _[8] && _[7] && ((M[7] = _[7]), (M[6] = M[1] / _[7])), M[6])) {
        const j = n(x.n) === "v" || (_[7] >= 150 && n(x.n) !== "p");
        ((M[6] = j ? Math.max(0.5, Math.round(M[6] * 2) / 2) : Math.max(1, Math.round(M[6]))), (M[1] = M[6] * M[7]));
      } else M[1] = x.n === 36 || x.n === 37 || x.n === 41 ? Math.max(3, Math.round(M[1])) : Math.max(5, Math.round(M[1] / 5) * 5);
    }
    d.push(m);
  }
  return d;
}
function qh() {
  const t = Kn();
  return (
    '<div class="pct" style="margin-top:14px"><b>' +
    a("Что не включать в меню") +
    '</b><span class="glbl" style="margin-top:2px">' +
    a("Не ем / не переношу") +
    '</span><div class="cdchips">' +
    ed
      .map(([e, n]) => '<button data-a="cex" data-x="' + e + '" aria-pressed="' + (t.ex || []).includes(e) + '">' + a(n) + "</button>")
      .join("") +
    '</div><input class="field" id="cexx" maxlength="200" value="' +
    y(t.exText || "") +
    '" placeholder="' +
    a("Другие продукты через запятую: например, гречка, банан") +
    '" style="font:500 15px var(--body)"><span class="glbl" style="margin-top:4px">' +
    a("Проблемы с ЖКТ") +
    '</span><div class="cdchips">' +
    nd
      .map(([e, n]) => '<button data-a="cgi" data-x="' + e + '" aria-pressed="' + (t.gi || []).includes(e) + '">' + a(n) + "</button>")
      .join("") +
    "</div>" +
    ((t.ex || []).includes("dairy")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "Непереносимость лактозы, не аллергия: большинство спокойно переносит 12–15 г лактозы в день — стакан молока; в твёрдых сырах её почти нет (обзор Shaukat 2010).",
          "Непереносимість лактози, не алергія: більшість спокійно переносить 12–15 г лактози на день — склянку молока; у твердих сирах її майже немає (огляд Shaukat 2010).",
          "Lactose intolerance, not allergy: most people tolerate 12–15 g of lactose a day — a glass of milk; hard cheeses have almost none (Shaukat 2010 review).",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    ((t.ex || []).includes("gluten")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "Целиакия — только строго без глютена, даже крошки важны. Овёс — с пометкой «без глютена».",
          "Целіакія — лише суворо без глютену, навіть крихти важливі. Овес — з позначкою «без глютену».",
          "Coeliac disease needs a strict gluten-free diet — even crumbs matter. Oats only if labelled gluten-free.",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    ((t.gi || []).includes("gastr")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "Рефлюкс: убраны кофе, шоколад, газировка, кислое, острое и жирное, алкоголь. Сильнее всего помогают снижение лишнего веса и ужин за 2–3 ч до сна (ACG 2022). При гастрите и язве диета не лечит: главное — лечение H. pylori и отказ от лишних обезболивающих (NSAID).",
          "Рефлюкс: прибрано каву, шоколад, газовані напої, кисле, гостре й жирне, алкоголь. Найбільше допомагають зниження зайвої ваги й вечеря за 2–3 год до сну (ACG 2022). При гастриті й виразці дієта не лікує: головне — лікування H. pylori і відмова від зайвих знеболювальних (НПЗП).",
          "Reflux: coffee, chocolate, fizzy drinks, acidic, spicy and fatty foods and alcohol are left out. Losing excess weight and eating dinner 2–3 h before bed help most (ACG 2022). For gastritis and ulcers diet doesn't heal: treating H. pylori and avoiding unnecessary NSAID painkillers matter most.",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    ((t.gi || []).includes("ibs")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "Вздутие, СРК: меню с низким FODMAP — лучшая диета при СРК по метаанализу (Black 2022). Это этап на 4–6 недель: потом возвращайте продукты по одному и смотрите на реакцию. Лучше — с диетологом.",
          "Здуття, СПК: меню з низьким FODMAP — найкраща дієта при СПК за метааналізом (Black 2022). Це етап на 4–6 тижнів: потім повертайте продукти по одному й дивіться на реакцію. Краще — з дієтологом.",
          "Bloating, IBS: a low-FODMAP menu — the best IBS diet in a meta-analysis (Black 2022). It's a 4–6 week phase: then bring foods back one at a time and watch your symptoms. Best with a dietitian.",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    ((t.gi || []).includes("panc")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "Поджелудочная, желчный: убраны очень жирные блюда и алкоголь. При хроническом панкреатите жир строго ограничивать не нужно, если нет жирного стула (ESPEN 2020); при приступе — к врачу.",
          "Підшлункова, жовчний: прибрано дуже жирні страви й алкоголь. При хронічному панкреатиті жир суворо обмежувати не треба, якщо немає жирного стільця (ESPEN 2020); при нападі — до лікаря.",
          "Pancreas, gallbladder: very fatty dishes and alcohol are left out. In chronic pancreatitis strict fat restriction isn't needed unless stools are fatty (ESPEN 2020); during an attack — see a doctor.",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    ((t.gi || []).includes("const")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "Запоры: в меню каждый день 2 киви — они увеличивают частоту стула (РКИ Gearry 2023); клетчатка из овощей и овса (AGA/ACG 2023). Пейте воду, добавляйте клетчатку постепенно.",
          "Закрепи: у меню щодня 2 ківі — вони збільшують частоту стільця (РКД Gearry 2023); клітковина з овочів і вівса (AGA/ACG 2023). Пийте воду, додавайте клітковину поступово.",
          "Constipation: the menu has 2 kiwifruit a day — they increase stool frequency (Gearry 2023 RCT); fibre from vegetables and oats (AGA/ACG 2023). Drink water and add fibre gradually.",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    ((t.gi || []).some(x => x !== "const")
      ? '<span class="muted" style="font-size:13px;display:block;margin-top:6px">' +
        [
          "5 небольших приёмов пищи в день (можно изменить ниже). Готовьте на пару, варите или запекайте. Кровь в стуле, рвота, похудение без причины — сразу к врачу.",
          "5 невеликих прийомів їжі на день (можна змінити нижче). Готуйте на пару, варіть або запікайте. Кров у стільці, блювання, схуднення без причини — одразу до лікаря.",
          "5 small meals a day (you can change this below). Steam, boil or bake. Blood in stool, vomiting or unexplained weight loss — see a doctor right away.",
        ][bn[Q] ?? 0] +
        "</span>"
      : "") +
    "</div>"
  );
}
try {
  localStorage.removeItem("tb_bc");
} catch {}
function rd(t) {
  return (
    '<div class="bcl lbph"><button class="bclb" data-a="bclbl" data-x="' +
    t +
    '"><span class="lbic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8.5 9h7M8.5 12h7M8.5 15h4"/></svg></span><span class="lbtx">' +
    a("Фото этикетки с КБЖУ") +
    '</span><span class="lbar" aria-hidden="true">›</span></button><button class="lbq" data-a="bclq" data-x="' +
    t +
    '" aria-expanded="false" aria-label="' +
    a("Подсказки") +
    '">?</button></div><div class="pct-msg lbh" id="lbh_' +
    t +
    '" hidden></div><input type="file" accept="image/*" id="bclf_' +
    t +
    '" data-lb="' +
    t +
    '" hidden><div class="pct-msg bcst" id="bcst_' +
    t +
    '" hidden></div>'
  );
}
async function LbI(f) {
  const u = URL.createObjectURL(f),
    m = new Image();
  m.src = u;
  await m.decode();
  let r = "";
  for (const [x, q] of [
    [1600, 0.85],
    [1280, 0.8],
    [1e3, 0.72],
  ]) {
    const c = Math.min(1, x / Math.max(m.naturalWidth, m.naturalHeight)),
      v = document.createElement("canvas");
    ((v.width = Math.round(m.naturalWidth * c)),
      (v.height = Math.round(m.naturalHeight * c)),
      v.getContext("2d").drawImage(m, 0, 0, v.width, v.height),
      (r = v.toDataURL("image/jpeg", q)));
    if (r.length < 1100 * 1024) break;
  }
  return (URL.revokeObjectURL(u), r);
}
async function LbP(f, t) {
  if (!f) return;
  if (!(Ot && ht)) {
    va(t, a("Фото этикетки работает в приложении в Telegram."));
    return;
  }
  va(t, "⏳ " + a("Читаю этикетку…"));
  let r;
  try {
    r = await _t("/api/foods/label", { img: await LbI(f), l: Q });
  } catch (e) {
    r = { error: / 429/.test(String(e && e.message)) ? "limit" : "net" };
  }
  const N = x => String(x).replace(".", Q === "en" ? "." : ",");
  if (!r || !r.ok || !Array.isArray(r.v)) {
    (va(
      t,
      a(
        r && r.error === "read"
          ? "Не получилось прочитать таблицу КБЖУ. Сфотографируйте её ближе, ровно и без бликов — или впишите цифры с упаковки."
          : r && r.error === "limit"
            ? "Слишком много фото этикеток. Попробуйте позже или впишите КБЖУ с упаковки."
            : "Нет связи с распознаванием. Попробуйте ещё раз или впишите КБЖУ с упаковки.",
      ),
    ),
      k("warn"),
      t === "f" ? ao(!0) : pd(""));
    return;
  }
  const v = r.v,
    n = r.n || "";
  if (
    (va(
      t,
      "✅ " +
        a("Распознано: ") +
        (n ? n + " — " : "") +
        et(v[0]) +
        " " +
        a("ккал") +
        " · " +
        a("Б") +
        " " +
        pt(v[1]) +
        " · " +
        a("Ж") +
        " " +
        pt(v[2]) +
        " · " +
        a("У") +
        " " +
        pt(v[3]) +
        " " +
        a("на 100 г"),
    ),
    k("ok"),
    t === "f")
  ) {
    const i = w("#fn");
    (i && (n || !i.value.trim()) && (i.value = n || a("Продукт")), (o._fauto = !1), (o._fsrc = null), vs(v), ao(!0));
    const h = w("#fhint");
    h &&
      (h.textContent =
        a("Сверьте КБЖУ с этикеткой: цифры прочитаны с фото.") +
        (r.chk === !1 ? " " + a("⚠️ Калории не сходятся с БЖУ — проверьте цифры.") : ""));
    const l = w("#fres");
    (l && (l.innerHTML = ""), fn());
    const g = w("#fg");
    g && (g.focus(), g.select());
  } else {
    (pd(n),
      [
        ["#mck", 0],
        ["#mcp2", 1],
        ["#mcf", 2],
        ["#mcc", 3],
      ].forEach(([s, j]) => {
        const e = w(s);
        e && (e.value = N(v[j]));
      }));
    const e = w("#mcn2");
    e && !e.value && e.focus();
  }
}
function va(t, e) {
  const n = w("#bcst_" + t);
  n && ((n.hidden = !e), (n.textContent = e || ""));
}
function Fl(t, e) {
  const n = +t[0] || 1,
    s = (t[1] * 4) / n,
    i = (t[2] * 9) / n,
    l = (t[3] * 4) / n,
    r = /сир|сыр|твор|cottage|йогур|yogurt|скір|скир|skyr|кефір|кефир|kefir|молок|milk|ряжан/i.test(
      String(e || "").replace(/\([^)]*\)/g, " "),
    );
  return /картоп|картоф|potato|батат|кукуруз|\bcorn\b/i.test(String(e || "")) && !/крахмал|starch/i.test(String(e || ""))
    ? "c"
    : n <= 90 && t[1] < 6 && !r
      ? "v"
      : s >= 0.32 || (r && s >= 0.22)
        ? "p"
        : n <= 90 && i < 0.5
          ? "v"
          : i >= 0.55
            ? "f"
            : l >= 0.45
              ? "c"
              : i >= 0.4
                ? "f"
                : "c";
}
const cd = { p: "🥩 Белок", c: "🍚 Углеводы", v: "🥦 Овощи и фрукты", f: "🥑 Жиры" };
function Ts() {
  const t = Kn();
  return ((t.my = Array.isArray(t.my) ? t.my : []), t.my);
}
function Rl() {
  const t = Ts(),
    e = { p: 0, c: 0, v: 0, f: 0 };
  t.forEach(s => e[Fl(s.v, s.n)]++);
  const n = ["p", "c", "v", "f"].filter(s => !e[s]);
  return (
    '<div class="mygrid">' +
    ["p", "c", "v", "f"]
      .map(
        s =>
          '<div class="myrole"><span class="glbl">' +
          a(cd[s]) +
          " · " +
          e[s] +
          '</span><div class="cdchips">' +
          t
            .map((i, l) =>
              Fl(i.v, i.n) === s ? '<button class="mychip" data-a="mydel" data-x="' + l + '">' + y(i.n) + " <b>×</b></button>" : "",
            )
            .join("") +
          (e[s] ? "" : '<span class="muted" style="font-size:13px">' + a("пока нет") + "</span>") +
          "</div></div>",
      )
      .join("") +
    "</div>" +
    (t.length && n.length
      ? '<div class="pct-msg" style="margin-top:6px">⚠️ ' +
        a("Добавьте: ") +
        n
          .map(s =>
            a(cd[s])
              .replace(/^\S+\s/, "")
              .toLowerCase(),
          )
          .join(", ") +
        a(" — так меню получится сбалансированным.") +
        "</div>"
      : "")
  );
}
function e0() {
  return (
    '<div class="pct" style="margin-top:14px"><b>' +
    a("Мои продукты для меню") +
    '</b><span class="muted" style="font-size:13px;line-height:1.45">' +
    a(
      "Выберите, что вы едите: мясо, рыба, творог, крупы, хлеб, овощи, фрукты, масло, орехи. Меню на 7 дней составится только из них — граммовки подберутся под ваши калории и БЖУ.",
    ) +
    '</span><div id="myblk">' +
    Rl() +
    '</div><input class="field" id="myq" maxlength="40" autocomplete="off" placeholder="' +
    a("Найти продукт: курица, гречка, яблоко…") +
    '" style="font:500 15px var(--body)"><div id="myres" class="stack" style="gap:6px"></div>' +
    rd("my") +
    '<div id="mycust" hidden></div>' +
    dd() +
    "</div>"
  );
}
function dd() {
  const t = Kn(),
    e = +t.mn || 4,
    n = t.eq !== !1,
    s = (o._tgt && +o._tgt.k) || ((Vt() || {}).t || {}).k || 0;
  return (
    '<span class="glbl" style="margin-top:10px;display:block">' +
    a("Приёмов пищи в день") +
    '</span><div class="seg" style="grid-template-columns:repeat(5,1fr);margin-top:6px">' +
    [2, 3, 4, 5, 6]
      .map(i => '<button data-a="cmn" data-x="' + i + '" aria-pressed="' + (e === i) + '"><b>' + i + "</b></button>")
      .join("") +
    '</div><span class="glbl" style="margin-top:10px;display:block">' +
    a("Порции") +
    '</span><div class="seg two" style="margin-top:6px">' +
    [
      [1, a("Равные")],
      [0, a("Обед больше, перекусы меньше")],
    ]
      .map(([i, l]) => '<button data-a="ceq" data-x="' + i + '" aria-pressed="' + (+n === i) + '"><b>' + l + "</b></button>")
      .join("") +
    '</div><span class="muted" style="font-size:13px;line-height:1.45">' +
    (n
      ? a("Каждый приём — полноценная тарелка: белок, гарнир, овощи и жиры, с одинаковыми калориями и БЖУ") +
        (s ? " (~" + et(s / e) + " " + a("ккал") + a(" на приём") + ")" : "") +
        "."
      : a("Обед — самый большой приём, перекусы — лёгкие.")) +
    "</span>"
  );
}
function n0(t) {
  if (((t = String(t || "").trim()), t.length < 2)) return "";
  const e = new Set(Ts().map(s => s.n.toLowerCase()));
  return (
    za(t)
      .filter(s => !e.has(s.n.toLowerCase()))
      .slice(0, 6)
      .map(
        s =>
          '<button class="fres" data-a="myadd" data-x="' +
          s.src +
          '"><span>+ ' +
          y(s.n) +
          "</span><small>" +
          et(s.v[0]) +
          " " +
          a("ккал") +
          " · " +
          a("Б") +
          pt(s.v[1]) +
          " " +
          a("Ж") +
          pt(s.v[2]) +
          " " +
          a("У") +
          pt(s.v[3]) +
          "</small></button>",
      )
      .join("") +
    '<button class="link" data-a="mycust" style="text-align:left">+ ' +
    a("Свой продукт «") +
    y(t) +
    a("» с КБЖУ с упаковки") +
    "</button>"
  );
}
function Dl(t) {
  const e = Ts();
  if (e.some(l => l.n.toLowerCase() === t.n.toLowerCase())) return;
  if (e.length >= 40) {
    tt(a("До 40 продуктов"));
    return;
  }
  (e.push({ n: t.n, v: t.v.slice(0, 6) }), Ue());
  const n = w("#myblk");
  n && (n.innerHTML = Rl());
  const s = w("#myq");
  s && (s.value = "");
  const i = w("#myres");
  (i && (i.innerHTML = ""), k("ok"));
}
function pd(t) {
  const e = w("#mycust");
  if (!e) return;
  if (!t) {
    const i = w("#mcn2");
    i && i.value && (t = i.value);
  }
  e.hidden = !1;
  const n = (i, l) => '<label><span class="flabel">' + l + '</span><input class="field" id="' + i + '" inputmode="decimal"></label>';
  e.innerHTML =
    '<div class="pct" style="margin-top:8px;background:var(--bg)"><b>' +
    a("Свой продукт") +
    '</b><input class="field" id="mcn2" maxlength="100" value="' +
    y(t) +
    '" placeholder="' +
    a("Название") +
    '"><div class="fform">' +
    n("mck", a("ккал / 100 г")) +
    n("mcp2", a("Белки / 100 г")) +
    n("mcf", a("Жиры / 100 г")) +
    n("mcc", a("Углеводы / 100 г")) +
    '</div><p class="muted" style="font-size:12.5px;margin:0;line-height:1.4">👥 ' +
    a(
      "Новый продукт попадёт в общую базу Million — другие пользователи тоже смогут его найти. Сохраняется только название и КБЖУ, без ваших данных.",
    ) +
    '</p><div class="err" id="mcerr2"></div><button class="btn primary wide" data-kbmain="mcn2 mck mcp2 mcf mcc" data-kbl="' +
    a("Добавить") +
    '" data-a="mycsave">' +
    a("Добавить в мои продукты") +
    "</button></div>";
  const s = w(t ? "#mck" : "#mcn2");
  s && s.focus();
}
function Bl(t, e, n, s) {
  const Z = t.filter(f => VgV(f.it)).map(f => [f.it, f.it.slice(3, 6)]);
  Z.forEach(([q]) => {
    q[3] = q[4] = q[5] = 0;
  });
  try {
    return Bl0(t, e, n, s);
  } finally {
    Z.forEach(([q, v]) => {
      ((q[3] = v[0]), (q[4] = v[1]), (q[5] = v[2]));
    });
  }
}
function Bl0(t, e, n, s) {
  const i = [3, 4, 5],
    l = [e.p, e.f, e.c],
    r = l.map(f => Math.max(f, 4)),
    c = f => (f.r === "v" ? Math.min(80, f.it[1]) : f.r === "f" ? 0 : 10),
    p = f => Math.max(c(f), f.r === "v" ? Math.min(250, n(f)) : n(f)),
    d = t.map(f => f.it[1]),
    u = () => {
      let f = 0;
      for (let b = 0; b < 3; b++) {
        let v = 0;
        for (const x of t) v += (x.it[1] * x.it[i[b]]) / 100;
        f += ((v - l[b]) / r[b]) ** 2;
      }
      return f;
    };
  if (!s) {
    for (let b = 0; b < 400; b++)
      t.forEach((v, x) => {
        let M = 0,
          _ = 0;
        for (let N = 0; N < 3; N++) {
          const U = v.it[i[N]] / 100;
          if (!U) continue;
          let D = 0;
          for (const S of t) S !== v && (D += (S.it[1] * S.it[i[N]]) / 100);
          ((M += (U * (l[N] - D)) / r[N] ** 2), (_ += (U * U) / r[N] ** 2));
        }
        const j = 0.004 / (d[x] + 30) ** 2;
        ((M += j * d[x]), (_ += j), _ > 0 && (v.it[1] = Math.min(p(v), Math.max(c(v), M / _))));
      });
    return;
  }
  const h = f => (f.it[6] ? f.it[7] * (f.it[7] >= 150 ? 0.5 : 1) : f.it[2] > 500 ? 1 : 5),
    m = (f, b) => {
      ((f.it[1] = b), f.it[6] && (f.it[6] = b / f.it[7]));
    };
  for (let f = 0; f < 60; f++) {
    let b = u(),
      v = null,
      x = 0;
    for (const M of t)
      for (const _ of [-1, 1]) {
        const j = h(M),
          N = M.it[1] + _ * j,
          U = M.it[6] ? (M.it[7] >= 150 ? M.it[7] * 0.5 : M.it[7]) : c(M);
        if (N < U - 1e-6 || N > p(M) * 1.15) continue;
        const D = M.it[1];
        m(M, N);
        const S = u();
        (m(M, D), S < b - 1e-6 && ((b = S), (v = M), (x = N)));
      }
    if (!v) break;
    m(v, x);
  }
}
function a0(t) {
  const e = Q === "uk" ? 1 : Q === "en" ? 2 : 0,
    n =
      /^(сывороточн\S*|сироватков\S*|пісн\S*|постн\S*|нежирн\S*|знежирен\S*|бел\S*|біл\S*|бур\S*|сыр(ая|ой)|сир(а|ий)|сух\S*|варен\S*|варён\S*|куриное|куряче|натуральн\S*|цельнозерн\S*|цільнозерн\S*|whey|lean|white|brown|raw|dry|boiled|plain|whole-grain|\d+([.,]\d+)?%)$/i,
    s = u =>
      String(u || "")
        .replace(/\s*\([^)]*\)/g, "")
        .replace(/^вівсяні пластівці$/i, "Вівсянка")
        .replace(/^овсяные хлопья$/i, "Овсянка")
        .replace(/^rolled oats$/i, "Oats")
        .split(/\s+/)
        .filter(h => h && !n.test(h))
        .join(" ")
        .trim() || String(u || "").trim(),
    i = { p: 0, c: 1, v: 2, f: 3 },
    l = u => {
      const h = pe.findIndex(m => m[hn] === u[0]);
      return h >= 0 ? co(h) : "c";
    },
    r = u =>
      /^(олія|оливкова олія|олива|масло|оливковое масло|сливочное масло|вершкове масло|olive oil|oil|butter|мед|мёд|honey|сахар|цукор|sugar)$/i.test(
        s(u[0]),
      ),
    c = t
      .filter(u => !r(u))
      .sort((u, h) => i[l(u)] - i[l(h)] || gn(h).k - gn(u).k)
      .map(u => s(u[0]))
      .filter((u, h, m) => u && m.indexOf(u) === h),
    p = (u, h) => (h ? u.charAt(0).toLowerCase() + u.slice(1) : u);
  let d = "";
  for (const [u, h] of c.entries()) {
    const m = (d ? d + " + " : "") + p(h, u);
    if (m.length > 40) break;
    d = m;
  }
  return d;
}
function s0(t) {
  const e = Q === "uk" ? 1 : Q === "en" ? 2 : 0,
    n = (c, p, d) => [c, p, d][e],
    s = t.flatMap(c =>
      String(c[0] || "")
        .toLowerCase()
        .split(/[\s(),/]+/)
        .filter(Boolean),
    ),
    i = c => {
      const p = new RegExp("^(?:" + c.source + ")", "i");
      return s.some(d => p.test(d));
    },
    l = [];
  (i(/протеин|протеїн|protein|казеин|казеїн|casein|гейнер|gainer/) &&
    l.push(
      n(
        "Протеин размешать в шейкере с водой или молоком.",
        "Протеїн збити в шейкері з водою або молоком.",
        "Shake the protein with water or milk.",
      ),
    ),
    i(/овсян|вівсян|oat|геркулес/) &&
      l.push(
        n(
          "Овсянку залить кипятком или горячим молоком на 5 мин.",
          "Вівсянку залити окропом або гарячим молоком на 5 хв.",
          "Pour boiling water or hot milk over the oats for 5 min.",
        ),
      ),
    i(/яйц|яйце|яєць|egg|омлет/) &&
      l.push(
        n("Яйца сварить 8–9 мин или пожарить яичницу.", "Яйця зварити 8–9 хв або підсмажити яєчню.", "Boil the eggs 8–9 min or fry them."),
      ),
    i(/рис|rice|греч|buckwh|макарон|паста\b|pasta|булгур|bulgur|киноа|кіноа|quinoa|кус-кус|couscous/) &&
      i(/сух|dry/) &&
      l.push(
        n(
          "Крупу отварить (рис 15 мин, гречка 20, макароны 10).",
          "Крупу зварити (рис 15 хв, гречка 20, макарони 10).",
          "Cook the grain (rice 15 min, buckwheat 20, pasta 10).",
        ),
      ),
    i(/курин|куряч|chicken|индейк|індич|turkey|говяд|яловичин|beef|телят|veal|свинин|pork|кролик|rabbit|филе|філе|fillet/) &&
      l.push(
        n(
          "Мясо запечь 20–25 мин при 190° или обжарить 6–8 мин.",
          "М’ясо запекти 20–25 хв при 190° або обсмажити 6–8 хв.",
          "Bake the meat 20–25 min at 190°C or pan-fry 6–8 min.",
        ),
      ),
    i(/лосос|salmon|тунец|тунець|tuna|треск|тріск|cod|рыб|риб|fish|кревет|shrimp|хек|hake|минтай|минтай|pollock/) &&
      l.push(n("Рыбу запечь 12–15 мин при 200°.", "Рибу запекти 12–15 хв при 200°.", "Bake the fish 12–15 min at 200°C.")),
    i(/картоф|картопл|potato|батат/) &&
      l.push(n("Картофель отварить 20 мин или запечь.", "Картоплю зварити 20 хв або запекти.", "Boil the potatoes 20 min or bake them.")),
    i(/брокк|брокол|broccol|спарж|asparag|фасоль строч|квасол|green bean|цветн|цвітн|caulifl|кабач|zucchin/) &&
      l.push(n("Овощи на пару 5–7 мин.", "Овочі на парі 5–7 хв.", "Steam the vegetables 5–7 min.")),
    i(/огур|огір|cucumb|помид|помідор|tomat|салат|lettuce|перец|перець|pepper/) &&
      l.push(n("Свежие овощи нарезать салатом.", "Свіжі овочі нарізати салатом.", "Chop the fresh vegetables into a salad.")),
    i(/йогур|yogurt|творог|сир кисломол|cottage|кефир|кефір|kefir|скир|скір|skyr/) &&
      l.push(
        n("Смешать в миске, остальное добавить сверху.", "Змішати в мисці, решту додати зверху.", "Mix in a bowl and add the rest on top."),
      ),
    i(/олив|олія|oil|масло слив|вершков|butter/) &&
      l.push(n("Масло добавить в гарнир или салат.", "Олію додати в гарнір або салат.", "Add the oil to the side dish or salad.")),
    l.length || l.push(n("Подать вместе, можно перекусом.", "Подати разом, можна як перекус.", "Serve together; works as a snack.")));
  let r = "";
  for (const c of l) {
    if ((r + " " + c).trim().length > 160) break;
    r = (r + " " + c).trim();
  }
  return r;
}
function MyV(D, T) {
  const g = { p: 0, f: 0, c: 0 };
  let n = 0;
  T.k > 0 &&
    D.forEach(d => {
      const q = ea(d);
      ((Math.abs(q.k - T.k) > T.k * 0.1 || ["p", "f", "c"].some(z => T[z] > 0 && Math.abs(q[z] - T[z]) > T[z] * 0.15)) && n++,
        ["p", "f", "c"].forEach(z => {
          T[z] > 0 && (g[z] += (q[z] - T[z]) / T[z] / D.length);
        }));
    });
  const lk = ["p", "c", "f"].filter(z => g[z] < -0.08).sort((x, y) => g[x] - g[y]);
  return n
    ? ". " +
        a("Дней не в норме: ") +
        n +
        a(" из 7.") +
        (lk.length
          ? " " +
            a("Добавьте: ") +
            lk
              .map(z =>
                a(cd[z])
                  .replace(/^\S+\s/, "")
                  .toLowerCase(),
              )
              .join(", ") +
            "."
          : "")
    : "";
}
function o0(t) {
  const e = o._calc || {},
    n = Math.min(6, Math.max(2, +e.mn || 4));
  const W = ud(t, MyP(), { n, eq: e.eq !== !1 }),
    R = W.map(i => i.map(l => (l && l.i && l.i.length ? Object.assign({}, l, { n: a0(l.i) || l.n, r: s0(l.i) }) : l)));
  return ((R._add = W._add || []), R);
}
function ud(t, e, n) {
  n = n || {};
  const s = Math.min(6, Math.max(2, +n.n || 4)),
    i = !!n.eq,
    l = { p: [], c: [], v: [], f: [] };
  e.forEach(F => l[Fl(F.v, F.n)].push(F));
  const r = {
      bp: /яй|яє|egg|омлет|omelet|сир|сыр|твор|cottage|йогур|yogurt|скір|скир|skyr|кефір|кефир|kefir|молок|milk|ряжан|протеин|протеїн|protein|казеин|казеїн|casein/i,
      bc: /овс|вівс|oat|хліб|хлеб|bread|гранол|granola|мюсл|muesl|лаваш|тост|toast|млин|блин|pancake|хлібц|хлебц|cake|пластів|хлопь|flakes|тортиль|tortilla|батон|loaf|сирник|syrnik|банан|banana/i,
      dairy:
        /сир|сыр|твор|cottage|йогур|yogurt|скір|скир|skyr|кефір|кефир|kefir|молок|milk|ряжан|протеин|протеїн|protein|казеин|казеїн|casein/i,
    },
    c = F =>
      /(^|\s)(мед|мёд)|honey|варен|джем|jam|цукор|сахар|sugar|шоколад|chocolate|сироп|syrup|халв|halva|зефір|зефир|цукерк|конфет|candy/i.test(
        F.n,
      ),
    p = F => F.v[3] >= 8 && F.v[1] < 2,
    d = F => F.v[0] >= 700 && F.v[1] < 2,
    u = F => F.n.replace(/\([^)]*\)/g, " "),
    h = {
      b: { p: F => r.bp.test(u(F)), c: F => r.bc.test(u(F)), v: p },
      l: { p: F => !r.bp.test(u(F)), c: F => !r.bc.test(u(F)) && !c(F), v: F => !p(F), f: d },
      s: { p: F => r.dairy.test(u(F)), v: p, f: F => !d(F) },
      d: { p: F => !r.bp.test(u(F)), c: F => !r.bc.test(u(F)) && !c(F), v: F => !p(F), f: d },
    };
  i && ((h.l.f = null), (h.d.f = null));
  const m = {
      swP: /протеин|протеїн|protein|казеин|казеїн|casein|кисломол|творог|cottage|йогур|yogurt|скір|скир|skyr|кефір|кефир|kefir|молок|milk|ряжан|зернист|рикот|ricotta/i,
      swC: /овс|вівс|oat|гранол|granola|мюсл|muesl|пластів|хлопь|flakes|печив|печен|cookie|савоярд|savoiard|галет|сирник|syrnik|млин|блин|pancake|вафл|waffle|мед|мёд|honey|варен|джем|jam|шоколад|chocolate|сироп|syrup|халв|зефір|зефир|цукерк|конфет|candy|хлібц|хлебц|rice cake|сухофрукт|фінік|финик|date|родзин|изюм|raisin|банан|banana/i,
      svC: /рис|rice|греч|buckwheat|булгур|bulgur|макар|паст|pasta|спагет|spaghetti|картоп|картоф|potato|кіноа|киноа|quinoa|кускус|couscous|перлов|пшон|пшен|millet|лапш|локшин|noodle|батат|квасол|фасол|нут|chickpea|сочев|чечев|lentil|bean|кукуруз|corn/i,
      fruit:
        /банан|banana|ябл|apple|груш|pear|ягод|berr|чорниц|черник|blueberr|полуниц|клубник|strawberr|малин|raspberr|апельс|orange|мандар|tanger|ківі|киви|kiwi|виноград|grape|персик|peach|абрикос|apricot|ананас|pineapple|манго|mango|слив|plum|черешн|вишн|cherr|гранат|pomegran|диня|дыня|melon|кавун|арбуз|watermelon|хурм|persimmon|інжир|инжир|fig/i,
      svF: /олі|масло(?!.*арах)|oil|авокад|avocad|олив|olive|маслин|сир тверд|сыр тв|hard cheese|моцарел|mozzarel|фет|feta|бринз|брынз|пармез|parmes|гауда|gouda|чедер|cheddar|сулугун|вершков|butter(?!.*peanut)/i,
      fish: /риб|рыб|fish|лосос|salmon|форел|trout|тріск|треск|cod|тилап|тілап|tilapia|минта|минтай|pollock|хек|hake|скумбр|mackerel|тунец|тунець|tuna|судак|дорад|dorado|сибас|seabass|оселед|сельд|herring|сардин|sardine/i,
      sea: /кревет|shrimp|prawn|кальмар|squid|мід|мид|mussel|морепрод|seafood/i,
      bird: /кур|chicken|індич|индей|turkey|качк|утк|duck|грудк/i,
      red: /ялович|говяд|beef|свин|pork|баран|lamb|телят|veal|кролик|rabbit|печінк|печень|liver/i,
      egg: /яй|яє|egg|омлет|omelet/i,
      pair: {
        fish: /рис|rice|картоп|картоф|potato|булгур|bulgur|кіноа|киноа|quinoa|кускус|couscous|батат|макар|паст|pasta/i,
        sea: /рис|rice|макар|паст|pasta|спагет|spaghetti|лапш|локшин|noodle|кускус|couscous/i,
        bird: /рис|rice|греч|buckwheat|макар|паст|pasta|булгур|bulgur|картоп|картоф|potato|кіноа|киноа|quinoa|кускус|couscous|лаваш|тортил/i,
        red: /картоп|картоф|potato|греч|buckwheat|булгур|bulgur|рис|rice|макар|паст|pasta|перлов/i,
        egg: /хліб|хлеб|bread|тост|toast|лаваш|тортил|картоп|картоф|potato/i,
      },
      pairV: {
        fish: /брок|broccol|шпинат|spinach|спарж|asparag|кабач|цукін|zucchin|стручк|green bean|салат|lettuce|помід|помид|томат|tomato|огір|огур|cucumb|цвітн|цветн|caulifl|лимон|lemon/i,
        sea: /брок|broccol|помід|помид|томат|tomato|перець|перец|pepper|кабач|цукін|zucchin|салат|lettuce|шпинат|spinach/i,
        egg: /помід|помид|томат|tomato|огір|огур|cucumb|перець|перец|pepper|шпинат|spinach|салат|lettuce|рукол|arugul|гриб|mushroom/i,
      },
    },
    f = F => u(F),
    b = (F, ct) => {
      const lt = f(F);
      return ct === "p"
        ? m.swP.test(lt)
          ? "sw"
          : "sv"
        : ct === "v"
          ? m.fruit.test(lt)
            ? "sw"
            : "sv"
          : ct === "c"
            ? m.svC.test(lt) && !m.swC.test(lt)
              ? "sv"
              : m.fruit.test(lt) || m.swC.test(lt) || c(F)
                ? "sw"
                : "both"
            : /кокос|coconut|арахіс|арахис|peanut|горіхов\S* паст|ореховая паст|nut butter|мигдальн\S* паст|миндальн\S* паст/i.test(lt)
              ? "sw"
              : m.svF.test(lt) || d(F)
                ? "sv"
                : c(F)
                  ? "sw"
                  : "both";
    },
    v = (F, ct, lt) => {
      const ft = b(F, ct);
      return ft === "both" || ft === lt;
    },
    x = F => (F && ["egg", "fish", "sea", "bird", "red"].find(ct => m[ct].test(f(F)))) || null,
    M = F => l.p.some(ct => v(ct, "p", F)),
    _ = F => l.c.some(ct => v(ct, "c", F)),
    j = (F, ct) => {
      if (F === "l" || F === "d") return M("sv") || !M("sw") ? "sv" : "sw";
      const lt = M("sw") && _("sw"),
        ft = l.p.some(
          ve => v(ve, "p", "sv") && (m.egg.test(f(ve)) || /сир|сыр|cheese|тунец|тунець|tuna|лосос|salmon|індич|индей|turkey/i.test(f(ve))),
        );
      return F === "b" ? (lt && !(ft && ct % 3 === 2) ? "sw" : ft || !lt ? "sv" : "sw") : lt ? "sw" : "sv";
    };
  let N = new Set();
  const U = (F, ct, lt, ft, ve) => {
      let Bt = l[F].filter(ut => v(ut, F, ft));
      if (!Bt.length) return null;
      if (lt === "b" && ft === "sv" && F === "p") {
        const ut = Bt.filter(xt => m.egg.test(f(xt)) || /сир|сыр|cheese/i.test(f(xt)));
        ut.length && (Bt = ut);
      }
      const ue = x(ve),
        ot = ue && (F === "c" ? m.pair[ue] : F === "v" ? m.pairV[ue] : null);
      if (ot) {
        const ut = Bt.filter(xt => ot.test(f(xt)));
        ut.length && (Bt = ut);
      }
      const wt = h[lt] && h[lt][F];
      if (wt && !(i && F === "f")) {
        const ut = Bt.filter(wt);
        ut.length && (Bt = ut);
      }
      if (F === "f") {
        const ut = Bt.filter(xt => m.svF.test(f(xt)) === (ft === "sv"));
        if ((ut.length && (Bt = ut), ft === "sv")) {
          const xt = Bt.filter(Ae => /олив|olive/i.test(f(Ae))),
            Zt = Bt.filter(d);
          xt.length ? (Bt = xt) : Zt.length && (Bt = Zt);
        }
      }
      if (F === "c" && ft === "sw") {
        const ut = Bt.filter(xt => !c(xt));
        ut.length && (Bt = ut);
      }
      const gt = Bt.length;
      for (let ut = 0; ut < gt; ut++) {
        const xt = Bt[(((ct + ut) % gt) + gt) % gt];
        if (F === "f" || !N.has(xt.n)) return xt;
      }
      return Bt[((ct % gt) + gt) % gt];
    },
    D = { p: 150, c: 0, v: 150, f: 15 },
    S = (F, ct) => {
      let lt =
        ct === "c"
          ? F.v[0] > 200
            ? 70
            : 180
          : ct === "f"
            ? F.v[0] > 500
              ? 10
              : 30
            : ct === "v" && p(F)
              ? F.v[4] > 0 && F.v[4] <= 200
                ? F.v[4]
                : 120
              : D[ct];
      return { x: F, r: ct, it: [F.n, lt, F.v[0], F.v[1], F.v[2], F.v[3]] };
    },
    L = { 2: ["b", "d"], 3: ["b", "l", "d"], 4: ["b", "l", "s", "d"], 5: ["b", "s", "l", "s", "d"], 6: ["b", "s", "l", "s", "d", "s"] }[
      s
    ].map((F, ct, lt) => (i && F === "s" && lt.slice(0, ct).includes("s") ? (ct % 2 ? "l" : "d") : F)),
    J = oo(s),
    $ = { b: 1, l: 1.3, d: 1, s: 0.5 },
    it = L.reduce((F, ct) => F + $[ct], 0),
    vt = L.map(F => (i ? 1 / s : $[F] / it)),
    Ht = {
      b: i
        ? [
            ["p", 0],
            ["c", 0],
            ["v", 0],
            ["f", 0],
          ]
        : [
            ["p", 0],
            ["c", 0],
            ["v", 0],
          ],
      l: [
        ["p", 1],
        ["c", 1],
        ["v", 1],
        ["f", 0],
      ],
      s: i
        ? [
            ["p", 2],
            ["c", 2],
            ["v", 2],
            ["f", 1],
          ]
        : [
            ["p", 2],
            ["v", 2],
            ["f", 1],
          ],
      d: [
        ["p", 2],
        ["c", 2],
        ["v", 2],
        ["f", 2],
      ],
    },
    P = { p: 3, f: 4, c: 5 },
    C = { p: 350, c: 400, v: 400, f: 60 },
    T = F =>
      d(F.x)
        ? 20
        : c(F.x)
          ? 40
          : F.r === "v" && p(F.x)
            ? Math.max(130, (F.x.v[4] > 0 && F.x.v[4] <= 200 ? F.x.v[4] : 120) * 1.1)
            : C[F.r] * (F.x.v[0] > 500 ? 0.5 : 1),
    O = F => F.reduce((ct, lt) => ct + (VgV(lt.it) ? 0 : (lt.it[1] * lt.it[2]) / 100), 0),
    X = (F, ct) => {
      const lt = { p: ct.p || (ct.k * 0.3) / 4, f: ct.f || (ct.k * 0.25) / 9, c: ct.c || (ct.k * 0.45) / 4 };
      for (let ft = 0; ft < 6; ft++) {
        for (const Bt of ["p", "f", "c"]) {
          const ue = F.filter(ut => ut.r === Bt),
            ot = F.reduce((ut, xt) => ut + (VgV(xt.it) ? 0 : (xt.it[1] * xt.it[P[Bt]]) / 100), 0),
            wt = ue.reduce((ut, xt) => ut + (xt.it[1] * xt.it[P[Bt]]) / 100, 0);
          if (wt < 1) continue;
          const gt = Math.min(2.5, Math.max(0.4, (lt[Bt] - (ot - wt)) / wt));
          ue.forEach(ut => {
            ut.it[1] = Math.min(ut.it[1] * gt, T(ut));
          });
        }
        const ve = O(F);
        if (ve > 0) {
          const Bt = Math.min(1.3, Math.max(0.75, ct.k / ve));
          Math.abs(Bt - 1) > 0.03 &&
            F.filter(ue => ue.r === "c" || ue.r === "v").forEach(ue => {
              ue.it[1] = Math.min(ue.it[1] * Bt, T(ue));
            });
        }
      }
      for (let ft = 0; ft < 6; ft++) {
        const ve = ct.k - O(F);
        if (Math.abs(ve) < ct.k * 0.02) break;
        for (const Bt of [["c"], ["c", "p", "f"], ["v", "c", "p", "f"]]) {
          const ue = F.filter(gt => Bt.includes(gt.r) && (ve < 0 || gt.it[1] < T(gt) - 1)),
            ot = O(ue);
          if (ot < 10) continue;
          const wt = Math.min(1.6, Math.max(0.6, 1 + ve / ot));
          ue.forEach(gt => {
            gt.it[1] = Math.min(gt.it[1] * wt, T(gt));
          });
          break;
        }
      }
    },
    Ct = [];
  {
    const F = lt => {
        const ft = pe[lt];
        return { n: ft[hn], v: [ft[3], ft[4], ft[5], ft[6], ft[7] || 0, ft[8] ? 1 : 0] };
      },
      ct = (lt, ft) => {
        let xS;
        try {
          xS = Ol(Kn() || {});
        } catch {
          xS = new Set();
        }
        if (xS.has(ft)) {
          const o2 = pe[ft][3] >= 700;
          ft = pe.findIndex((q, i) => !xS.has(i) && co(i) === lt && (lt !== "f" || q[3] >= 700 === o2));
          if (ft < 0) return;
        }
        const ve = F(ft);
        l[lt].some(Bt => Bt.n === ve.n) || (l[lt].push(ve), Ct.push(ve.n));
      };
    (l.p.length || ct("p", 0),
      l.c.length || ct("c", 18),
      l.f.some(lt => v(lt, "f", "sv") && d(lt)) || ct("f", 36),
      L.some((lt, ft) => j(lt, 0) === "sw") && !l.f.some(lt => v(lt, "f", "sw")) && ct("f", 40));
  }
  const Tt = [];
  for (let F = 0; F < 7; F++) {
    N = new Set();
    const ct = L.map((ot, wt) => {
        const gt = new Set(),
          ut = [],
          xt = j(ot, F);
        let Zt = null;
        for (const [be, Ft] of Ht[ot]) {
          if (ot === "s" && !i && ut.length >= 2) break;
          const te = U(be, F + Ft + wt, ot, xt, Zt);
          !te || gt.has(te.n) || (be === "p" && (Zt = te), gt.add(te.n), N.add(te.n), ut.push(S(te, be)));
        }
        const Ae = O(ut) || 1,
          cn = Math.min(3, Math.max(0.4, (t.k * vt[wt]) / Ae));
        if (ut.some(be => be.r === "v" && p(be.x)) && ut.length > 2) {
          const be = ut.findIndex(Ft => c(Ft.x));
          be >= 0 && ut.splice(be, 1);
        }
        return (
          ut.forEach(be => {
            be.it[1] *= be.r === "v" ? (p(be.x) ? 1 : Math.min(cn, 1.3)) : cn;
          }),
          { n: J[wt], items: ut, sh: vt[wt], k: ot, st: xt, prot: Zt }
        );
      }).filter(ot => ot.items.length),
      lt = { p: t.p || (t.k * 0.3) / 4, f: t.f || (t.k * 0.25) / 9, c: t.c || (t.k * 0.45) / 4 },
      ft = ot => ({ p: lt.p * ot.sh, f: lt.f * ot.sh, c: lt.c * ot.sh }),
      ve = ot => {
        const wt = ft(ot),
          gt = { p: 0, f: 0, c: 0 };
        for (const Zt of ot.items)
          VgV(Zt.it) ||
            ((gt.p += (Zt.it[1] * Zt.it[3]) / 100), (gt.f += (Zt.it[1] * Zt.it[4]) / 100), (gt.c += (Zt.it[1] * Zt.it[5]) / 100));
        let ut = null,
          xt = 0.08;
        for (const Zt of ["p", "c", "f"]) {
          const Ae = (wt[Zt] - gt[Zt]) / wt[Zt];
          Ae > xt && ((xt = Ae), (ut = Zt));
        }
        return ut;
      },
      Bt = (ot, wt) => {
        const gt = new Set(ot.items.map(Ft => Ft.x.n)),
          ut = h[ot.k] && h[ot.k][wt],
          xt = {
            p: Ft => Ft.v[1] * 4 > Ft.v[2] * 9 && Ft.v[1] * 4 > Ft.v[3] * 4,
            c: Ft => Ft.v[3] * 4 > Ft.v[1] * 4 + Ft.v[2] * 9 && !(ot.st === "sv" && c(Ft)),
            f: Ft => Ft.v[2] * 9 > Ft.v[1] * 4 + Ft.v[3] * 4,
          }[wt],
          Zt = ot.items.some(Ft => Ft.r === "v" && p(Ft.x));
        let Ae = (l[wt] || []).filter(
          Ft =>
            !gt.has(Ft.n) &&
            xt(Ft) &&
            v(Ft, wt, ot.st) &&
            !(Zt && c(Ft)) &&
            (wt !== "p" || !ot.prot || x(Ft) === x(ot.prot) || (x(ot.prot) === "egg" && r.dairy.test(f(Ft)))),
        );
        if (ut) {
          const Ft = Ae.filter(ut);
          Ft.length && (Ae = Ft);
        }
        const cn = x(ot.prot),
          be = cn && wt === "c" && m.pair[cn];
        if (be) {
          const Ft = Ae.filter(te => be.test(f(te)));
          Ft.length && (Ae = Ft);
        }
        return Ae.length ? Ae[(F + ot.items.length) % Ae.length] : null;
      };
    (i
      ? ct.forEach(ot => {
          (X(ot.items, { k: t.k * ot.sh, p: lt.p * ot.sh, f: lt.f * ot.sh, c: lt.c * ot.sh }), Bl(ot.items, ft(ot), T, !1));
          for (let wt = 0; wt < 2; wt++) {
            const gt = ve(ot);
            if (!gt) break;
            const ut = Bt(ot, gt);
            if (!ut) break;
            const xt = S(ut, gt);
            ((xt.it[1] = gt === "f" ? (ut.v[0] > 500 ? 5 : 15) : 40), ot.items.push(xt), Bl(ot.items, ft(ot), T, !1));
          }
        })
      : X([].concat(...ct.map(ot => ot.items)), t),
      ct.forEach(ot => {
        ot.items = ot.items.filter(wt => !(wt.r === "f" && wt.it[1] < (wt.it[2] > 500 ? 3 : 5)));
      }));
    for (const ot of [].concat(...ct.map(wt => wt.items))) {
      const wt = ot.it,
        gt = ot.x.v[4],
        ut = ot.x.v[5];
      if (gt && ut) {
        const xt = gt >= 150 ? Math.max(0.5, Math.round((wt[1] / gt) * 2) / 2) : Math.max(1, Math.round(wt[1] / gt));
        ((wt[1] = xt * gt), wt.push(xt, gt));
      } else wt[1] = wt[2] > 500 ? Math.max(3, Math.round(wt[1])) : Math.max(5, Math.round(wt[1] / 5) * 5);
    }
    (i
      ? ct.forEach(ot => Bl(ot.items, ft(ot), T, !0))
      : ((ot, wt) => {
          const gt = wt - O(ot);
          if (!(Math.abs(gt) < wt * 0.015))
            for (const ut of ["c", "p", "v", "f"]) {
              const xt = ot.filter(cn => cn.r === ut && !cn.it[6]).sort((cn, be) => be.it[1] * be.it[2] - cn.it[1] * cn.it[2])[0];
              if (!xt) continue;
              const Zt = xt.it[1] + gt / (xt.it[2] / 100),
                Ae = xt.it[2] > 500 ? Math.max(3, Math.round(Zt)) : Math.max(5, Math.round(Zt / 5) * 5);
              if (!(Ae > T(xt) * 1.15)) {
                xt.it[1] = Ae;
                return;
              }
            }
        })([].concat(...ct.map(ot => ot.items)), t.k),
      Tt.push(ct.map(ot => ({ n: ot.n, i: ot.items.map(wt => wt.it) }))));
  }
  return ((Tt._add = Ct), Tt);
}
