const PLW = {
  att: [
    ["требует внимания", "требуют внимания", "требуют внимания"],
    ["потребує уваги", "потребують уваги", "потребують уваги"],
    ["needs attention", "need attention"],
  ],
  note: [
    ["есть замечания", "есть замечания", "есть замечания"],
    ["має зауваження", "мають зауваження", "мають зауваження"],
    ["has notes", "have notes"],
  ],
  noacc: [
    ["клиент ещё не открыл доступ", "клиента ещё не открыли доступ", "клиентов ещё не открыли доступ"],
    ["клієнт ще не відкрив доступ", "клієнти ще не відкрили доступ", "клієнтів ще не відкрили доступ"],
    ["client hasn’t shared access yet", "clients haven’t shared access yet"],
  ],
  cl: [
    ["клиент", "клиента", "клиентов"],
    ["клієнт", "клієнти", "клієнтів"],
    ["client", "clients"],
  ],
};
function PLw(n, k) {
  const f = PLW[k][Q === "uk" ? 1 : Q === "en" ? 2 : 0];
  if (Q === "en") return f[n === 1 ? 0 : 1];
  const m = n % 10,
    h = n % 100;
  return f[m === 1 && h !== 11 ? 0 : m >= 2 && m <= 4 && (h < 12 || h > 14) ? 1 : 2];
}
function CSo(n) {
  const tm = q(dt(new Date(), 1));
  CAt = new Set();
  return n
    .map((r, i) => {
      let at = !1;
      try {
        at = _h(r).some(h => h.lv >= 2);
      } catch {}
      at && CAt.add(r);
      const c = Oo(r);
      return { r, i, s: at ? 0 : c.next && c.next.date <= tm ? 1 : 2 };
    })
    .sort((x, y) => x.s - y.s || x.i - y.i)
    .map(x => x.r);
}
let CAt = new Set();
function Ch(t) {
  if (!Se() || !t.length) return "";
  const e = t.filter(u => yn(u) && !Pe[u.toLowerCase()]);
  (e.length &&
    Date.now() - td > 6e4 &&
    ((td = Date.now()),
    e.forEach(u => {
      Pe[u.toLowerCase()] = { snap: null, ts: 0 };
    }),
    Promise.all(e.map(u => Hs(u, !0))).then(() => {
      o.home === "coach" && o.tab === "train" && !o.act && A();
    })),
    rt ||
      Gn().then(() => {
        o.home === "coach" && A();
      }));
  const n = t.map(u => ({ n: u, is: _h(u) })),
    s = u => u.is.reduce((h, m) => h + m.lv, 0),
    i = n.filter(u => u.is.some(h => h.lv >= 2)).sort((u, h) => s(h) - s(u)),
    l = n.filter(u => !u.is.some(h => h.lv >= 1)).length,
    r = n.length - i.length - l;
  const OP = CiO();
  let c =
    (() => {
      const m = CMv("");
      return m ? '<div style="margin:0 0 12px">' + m + "</div>" : "";
    })() +
    '<div class="gcard cigc' +
    (OP ? " open" : "") +
    '"><button class="cisum" data-a="ciotog" aria-expanded="' +
    OP +
    '"><span class="gt">' +
    lo +
    " " +
    a("Подсказки Million") +
    '</span><span class="gnote">' +
    (i.length ? "🔴 " + i.length + " " + PLw(i.length, "att") + " · " : "") +
    (r ? "🟡 " + r + " " + PLw(r, "note") + " · " : "") +
    "🟢 " +
    l +
    " " +
    a("в норме") +
    '</span><span class="go">' +
    (OP ? "▴" : "▾") +
    "</span></button>";
  if (!OP) return c + "</div>";
  const p = i.concat(n.filter(u => !i.includes(u) && u.is.some(h => h.lv >= 1)).sort((u, h) => s(h) - s(u))).slice(0, 6);
  p.length
    ? (c +=
        '<div class="stack" style="gap:8px;margin-top:10px">' +
        p
          .map(u => {
            const h = u.is[0];
            return (
              '<div class="ciro ' +
              (h.lv >= 3 ? "bad" : h.lv >= 2 ? "warn" : "soft") +
              '" data-a="clcard" data-x="' +
              y(u.n) +
              '" role="button" tabindex="0" aria-label="' +
              y(a("Карточка клиента") + ": " + u.n) +
              '"><div class="cih"><span class="clav">' +
              y(us(u.n)) +
              hs(Ve(u.n)) +
              "</span><b>" +
              y(u.n) +
              '</b><span class="cigo" aria-hidden="true">›</span></div><div class="cichips">' +
              u.is
                .filter(f => f.lv >= 1)
                .slice(0, 4)
                .map(f => '<span class="cich l' + f.lv + '">' + y(f.lab) + "</span>")
                .join("") +
              '</div><p><span class="cibulb">💡</span> ' +
              y(h.act) +
              '</p><div class="btnrow"><button class="btn" data-a="clan" data-x="' +
              y(u.n) +
              '">📊 ' +
              a("Анализ") +
              '</button><button class="btn" data-a="clshare" data-x="' +
              y(u.n) +
              '">💬 ' +
              a("Написать") +
              "</button></div></div>"
            );
          })
          .join("") +
        "</div>")
    : (c +=
        '<p class="gnote" style="margin-top:10px">' +
        a("У всех клиентов всё по плану. Хороший момент похвалить их за неделю! 💪") +
        "</p>");
  const d = n.filter(u => u.is.some(h => h.lab === a("нет доступа"))).length;
  return (
    d &&
      (c +=
        '<p class="note">' +
        d +
        " " +
        PLw(d, "noacc") +
        a(" — для них подсказки неполные. Попросите доступ в карточке клиента: «🗓 История» → «Попросить доступ».") +
        "</p>"),
    c + "</div>"
  );
}
const Lh = {
  gswap(t) {
    Pt();
    const e = w(".panel");
    ((o._gy = e ? e.scrollTop : 0), (o._gsw = t), H(ih(t), "gswap"));
  },
  gswapto(t) {
    const e = (o._gswl || [])[+t];
    e && yl(e);
  },
  gswown() {
    const t = Y((w("#gsown") || {}).value, 80);
    if (!t) {
      const e = w("#gsown");
      e && e.focus();
      return;
    }
    Pa(t, "#gsown", "gswown") && yl(t);
  },
  gswback() {
    yl(o._gsw);
  },
  gswcancel() {
    const x = o._gsw;
    ((o._gsw = null), H(on(), "gen"));
    const t = w(".panel");
    t && o._gy != null && (t.scrollTop = o._gy);
    const b = x && [...document.querySelectorAll('#sheetBody [data-a="gswap"]')].find(e => e.dataset.x === x);
    if (t && b) {
      const r = b.getBoundingClientRect(),
        p = t.getBoundingClientRect();
      (r.top < p.top + 60 || r.bottom > p.bottom - 40) && (t.scrollTop += r.top - p.top - p.height * 0.4);
    }
  },
  govst(x) {
    const [f, d] = String(x).split(":"),
      O = o._ov;
    if (!O || !(f in O)) return;
    O[f] = Math.min(f === "s" ? 10 : 50, Math.max(1, O[f] + +d));
    const e = w("#ov_" + f);
    e && (e.textContent = O[f]);
    k("light");
  },
  govsave() {
    const t = o._gsw,
      O = o._ov;
    if (!t || !O) return;
    const W = parseFloat(String((w("#ov_w") || {}).value || "").replace(",", "."));
    const g = o.gen;
    ((g.ovr = g.ovr || {}), (g.ovr[t] = { s: O.s, r: O.r, w: W > 0 && W < 1e3 ? W : 0 }), k("ok"), G.gswcancel(), Pt());
  },
  govreset() {
    const t = o._gsw,
      g = o.gen;
    if (!t) return;
    (g.ovr && delete g.ovr[t], k("ok"), G.gswcancel(), Pt());
  },
};
function PrG() {
  try {
    return JSON.parse(localStorage.getItem("tb_prof") || "{}") || {};
  } catch {
    return {};
  }
}
function PrV(k, v) {
  if (v == null || v === "") return null;
  if (k === "sex") return v === "m" || v === "f" ? v : null;
  const n = parseFloat(String(v).replace(",", "."));
  const R = { age: [10, 99], h: [100, 250], w: [30, 300] }[k];
  if (!R || !(n >= R[0] && n <= R[1])) return null;
  return k === "age" ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
}
function PrP(ch, src, fill) {
  const up = key => {
    try {
      const j = JSON.parse(localStorage.getItem(key) || "{}") || {};
      let c = 0;
      for (const k in ch) (!fill || j[k] == null || j[k] === "") && j[k] !== ch[k] && ((j[k] = ch[k]), (c = 1));
      c && localStorage.setItem(key, JSON.stringify(j));
    } catch {}
  };
  src !== "gen" && up("tb_gen");
  src !== "calc" && up("tb_food");
  if (src !== "gen" && o.gen && o.gen.who == null) for (const k in ch) (!fill || !o.gen[k]) && (o.gen[k] = ch[k]);
  if (src !== "calc" && o._calc && !o._calc._who && (o._calc._key || "tb_food") === "tb_food")
    for (const k in ch) (!fill || !o._calc[k]) && (o._calc[k] = ch[k]);
  if (ch.sex && !fill)
    try {
      localStorage.setItem("tb_msex", ch.sex);
    } catch {}
  ch.w && !fill && src !== "meas" && src !== "bw" && CwPx();
  if (ch.w && src !== "bw" && (!fill || !o.bw)) {
    const n = +ch.w;
    n >= 30 && n <= 300 && Math.abs((o.bw || 0) - n) > 0.01 && ((o.bw = Math.round(n * 100) / 100), In());
  }
}
function PrS(v, src) {
  const P = PrG(),
    ch = {};
  for (const k of ["sex", "age", "h", "w"]) {
    const x = PrV(k, v[k]);
    x != null && x !== P[k] && ((P[k] = x), (ch[k] = x));
  }
  if (!Object.keys(ch).length) return;
  P.t = Date.now();
  try {
    localStorage.setItem("tb_prof", JSON.stringify(P));
  } catch {}
  PrP(ch, src);
}
/* the name from the first-entry chat: only for the greeting on this phone; never in the coach's copy, links or requests to the server */
function PrNm(n) {
  const P = PrG();
  n = Y(n, 30);
  if (!n || P.nm === n) return;
  P.nm = n;
  P.t = P.t || Date.now();
  try {
    localStorage.setItem("tb_prof", JSON.stringify(P));
  } catch {}
}
function PrInit() {
  try {
    let P = PrG();
    if (!P.t) {
      const F = JSON.parse(localStorage.getItem("tb_food") || "{}") || {},
        Gn0 = JSON.parse(localStorage.getItem("tb_gen") || "{}") || {};
      P = P.nm ? { nm: P.nm } : {};
      for (const k of ["sex", "age", "h", "w"]) {
        const x = PrV(k, F[k]) ?? PrV(k, Gn0[k]);
        x != null && (P[k] = x);
      }
      !P.w && o.bw && (P.w = PrV("w", o.bw) || void 0);
      P.sex || (P.sex = PrV("sex", localStorage.getItem("tb_msex")) || void 0);
      P.t = Date.now();
      localStorage.setItem("tb_prof", JSON.stringify(P));
    }
    const ch = {};
    for (const k of ["sex", "age", "h", "w"]) P[k] && (ch[k] = P[k]);
    Object.keys(ch).length && PrP(ch, "init", 1);
  } catch (e) {
    ErB(e);
  }
}
function Pt() {
  const t = o.gen;
  if (!t) return;
  const e = n => {
    const s = w(n);
    return s ? s.value : null;
  };
  const P0 = { age: t.age, h: t.h, w: t.w };
  for (const [n, s] of [
    ["w", "#gw"],
    ["h", "#gh"],
    ["age", "#ga"],
    ["note", "#gnote"],
    ["steps", "#gsteps"],
    ["cyc", "#gcyc"],
    ["cyl", "#gcyl"],
  ]) {
    const i = e(s);
    i != null && (t[n] = i);
  }
  if (t.who != null) {
    const n = e("#gwho");
    n != null && (t.who = n);
  }
  Array.isArray(t.man) &&
    t.man.forEach((n, s) => {
      const i = e("#gmn_" + s);
      i != null && (n.n = Y(i, 60));
    });
  Array.isArray(t.custom) &&
    t.custom.forEach((n, s) => {
      const i = w("#gcn_" + s);
      if (i) {
        Array.isArray(t.cn) || (t.cn = []);
        const v = Y(i.value, 60);
        t.cn[s] = v && v !== i.dataset.auto ? v : "";
      }
    });
  try {
    localStorage.setItem(
      "tb_gen",
      JSON.stringify({
        days: t.days,
        sex: t.sex,
        age: t.age,
        h: t.h,
        w: t.w,
        act: t.act,
        steps: t.steps || "",
        health: t.health,
        note: t.note,
        goal: t.goal,
        lvl: t.lvl,
        home: t.home,
        bar: !!t.bar,
        split: t.split || "",
        sa: t.sa || 0,
        custom: t.custom || null,
        cn: t.cn || null,
        st: t.st || "",
        wd: t.wd,
        weeks: t.weeks,
        wa: t.wa,
        wm: t.wm,
        mode: t.mode || "auto",
        man: t.man || null,
        based: t.based || "",
        bsig: t.bsig || "",
        manWho: t.manWho == null ? null : t.manWho,
        msl: t.msl || 0,
        msp: t.msp || "",
        mrest: t.mrest || 0,
        sch: t.sch || "",
        mra: t.mra || null,
        cyc: t.cyc || "",
        cyl: t.cyl || "",
        ovr: t.ovr || null,
        _pk: t._pk || "",
      }),
    );
  } catch {}
  {
    const ch = {};
    for (const k in P0) String(t[k] ?? "") !== String(P0[k] ?? "") && (ch[k] = t[k]);
    Object.keys(ch).length && (t.who == null ? PrS(ch, "gen") : String(t.who).trim() && ClMs(String(t.who).trim(), ch));
  }
  if (t.who != null && String(t.who).trim() && (t.sex === "m" || t.sex === "f"))
    try {
      const W = String(t.who).trim(),
        M = JSON.parse(localStorage.getItem("tb_msexc") || "{}") || {},
        K = Object.keys(M).find(l => I(l, W)) || W;
      M[K] !== t.sex && ((M[K] = t.sex), localStorage.setItem("tb_msexc", JSON.stringify(M)));
    } catch {}
  try {
    if (t._pk && t._pk !== "c:") {
      const M = JSON.parse(localStorage.getItem("tb_genp") || "{}") || {},
        c = {};
      GPF.forEach(f => (c[f] = t[f] === void 0 ? null : JSON.parse(JSON.stringify(t[f]))));
      ((M[t._pk] = c), localStorage.setItem("tb_genp", JSON.stringify(M)));
    }
  } catch {}
}
function ae() {
  const t = w(".panel"),
    e = t ? t.scrollTop : 0;
  (Pt(), H(on(), "gen"));
  const n = w(".panel");
  n && (n.scrollTop = e);
}
