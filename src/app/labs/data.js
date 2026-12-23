(Object.assign(G, {
  repmerge(t) {
    const e = String(t).indexOf("|"),
      n = t.slice(0, e),
      s = t.slice(e + 1);
    let i = 0;
    const CX = [];
    for (const l of o.reps) I(Qt(l), n) && ((l.cw = s), CX.push(...CiIn(l.ci)), An(l), i++);
    for (const l of o.plans) l.who && I(l.who, n) && (l.who = s);
    (CiRm(n, s, CX), jt(), (o.hf = "c:" + s), k("ok"), tt(a("Объединено отчётов: ") + i), A());
  },
}),
  Object.assign(G, {
    async plrec() {
      tt(a("Ищем…"));
      let t = 0,
        e = "";
      try {
        t = await Us(!1);
      } catch (s) {
        e = "err: " + (s && s.message) + " ";
      }
      const n = await Ag();
      try {
        const s = await new Promise(i => {
          try {
            se.getKeys((l, r) => i(l || !Array.isArray(r) ? [] : r));
          } catch {
            i([]);
          }
        });
        e +=
          "v " +
          Hi +
          " · keys " +
          s.length +
          " · plan keys " +
          s.filter(i => /^plans/.test(i)).length +
          " · sent " +
          (n ? n.length : "—") +
          " · plans " +
          o.plans.length;
      } catch {}
      H(Eg(n, t, e), "plrec");
    },
    plrestore() {
      const t = o._plg || [];
      let e = 0;
      (t.forEach((n, s) => {
        const i = (w("#plg" + s) || {}).value || "";
        if (i)
          for (const l of n.ps) {
            if (o.plans.some(d => d.id === l.id)) continue;
            const r = l.i.map(([d, u, h, m]) => {
                let f = o.ex.findIndex(v => v.toLowerCase() === String(d).toLowerCase());
                f < 0 && (o.ex.push(String(d).slice(0, 80)), (f = o.ex.length - 1));
                const b = { x: f, s: u };
                return (h && (b.c = h), m === 1 && (b.ss = 1), b);
              }),
              c = { id: l.id, date: l.d, name: l.n || "", who: i, items: r, sent: +n.at > 1e12 ? +n.at : Date.now() },
              p = o.reps.find(d => d.pid === l.id);
            (p && (c.done = p.id), o.plans.push(c), e++);
          }
      }),
        e && (He(), jt()),
        W(),
        A(),
        tt(a("Восстановлено планов: ") + e));
    },
  }),
  Object.assign(G, {
    pss(t) {
      Et();
      const e = o.pe.items[+t];
      if (e) {
        if (e.ss) delete e.ss;
        else {
          e.ss = 1;
          const n = Bi(o.pe.items, +t);
          if (n && n.size > Sr) {
            (delete e.ss, k("warn"), tt(a("В суперсете может быть не больше 4 упражнений")));
            return;
          }
        }
        (k("light"), Dt());
      }
    },
  }),
  Object.assign(G, {
    punit(t) {
      (typeof Et == "function" && Et(), (o.unit = "kg"), In(), k("light"), Dt(), A());
    },
  }),
  Object.assign(G, {
    calm(t) {
      o.calM = t === "m";
      try {
        localStorage.setItem("tb_calm", o.calM ? "1" : "0");
      } catch {}
      (k("light"), A());
    },
    mnav(t) {
      ((o.mOff += +t), (o.mSel = null), k("light"), A());
    },
    cday(t) {
      if (o.pickPlan && t && o.hf === "me" && t >= mt() && !en(t)) return ((o.pickPlan = !1), (o.mSel = t), k("light"), G.pnew(t));
      if (t) {
        const d = z(t),
          n = new Date(),
          m = (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth();
        m !== o.mOff && ((o.mOff = m), (o.mSel = null));
      }
      ((o.mSel = t && o.mSel !== t ? t : null), (o.calHint = !1), k("light"), A(), o.mSel && gDay());
    },
    mnow() {
      ((o.mOff = 0), (o.mSel = null), A());
    },
    calopen() {
      ((o.calHint = !1), (o.hf = "me"), (o.mOff = 0), (o.mSel = null), (o.tab = "hist"), A(), window.scrollTo(0, 0));
    },
    calplan() {
      if (o.hf === "me" && o.mSel && o.mSel >= mt() && !en(o.mSel)) return G.pnew(o.mSel);
      ((o.pickPlan = !0),
        (o.hf = "me"),
        (o.mOff = 0),
        (o.mSel = null),
        (o.tab = "hist"),
        A(),
        setTimeout(() => {
          const t = document.getElementById("hcal");
          t && (Ja(t), t.classList.remove("calglow"), t.offsetWidth, t.classList.add("calglow"));
        }, 60));
    },
  }));
const LbPJ = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
let LB = null,
  CLB = null;
const LbIc =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 9.5V3"/><path d="M7.5 14.5h9"/></svg>';
function LbDemo() {
  const d = n => {
      const s = new Date();
      return (s.setDate(s.getDate() - n), q(s));
    },
    T = a("Тестостерон общий"),
    E = a("Эстрадиол (E2)"),
    P = a("Пролактин"),
    Hg = a("Гемоглобин"),
    Gl = a("Глюкоза"),
    D = a("Витамин D (25-OH)");
  const r = [
    [
      d(420),
      [
        [T, "testosterone_total", 18.2, "нмоль/л", 8.64, 29],
        [E, "estradiol", 28.4, "пг/мл", 11.3, 43.2],
        [P, "prolactin", 21.26, "нг/мл", 2.64, 13.13],
        [Hg, "hemoglobin", 146, "г/л", 130, 160],
        [D, "vitamin_d", 19, "нг/мл", 30, 100],
      ],
    ],
    [
      d(240),
      [
        [T, "testosterone_total", 24.1, "нмоль/л", 8.64, 29],
        [E, "estradiol", 30.2, "пг/мл", 11.3, 43.2],
        [P, "prolactin", 15.47, "нг/мл", 2.64, 13.13],
        [Gl, "glucose", 5.1, "ммоль/л", 3.9, 5.6],
        [D, "vitamin_d", 27, "нг/мл", 30, 100],
      ],
    ],
    [
      d(83),
      [
        [T, "testosterone_total", 33.46, "нмоль/л", 8.64, 29],
        [E, "estradiol", 46.2, "пг/мл", 11.3, 43.2],
        [P, "prolactin", 13.86, "нг/мл", 2.64, 13.13],
        [Hg, "hemoglobin", 151, "г/л", 130, 160],
        [Gl, "glucose", 4.9, "ммоль/л", 3.9, 5.6],
        [D, "vitamin_d", 41, "нг/мл", 30, 100],
      ],
    ],
  ];
  const L = r.map(([x, it], i) => ({ id: "demo" + i, d: x, it }));
  return ((L._demo = 1), L);
}
// owner 10.12: the section restarts from zero — once per account (cloud flag labr) all own studies and coach-added client studies are cleared;
// a copy stays on the phone (localStorage tb_labs_old / tb_clab_old). Not in demo mode.
// bug 10.12 (owner: «only one result left»): the tab saved before the stored studies were read (LB null → []), and an unreadable cloud value became [] —
// the next save overwrote everything. Now a save waits for a successful read (LbLd), a broken value is salvaged (Ca) and the local copy tb_bk_labs is used
let LbLd = 0,
  LbLP = null,
  CLbLd = 0,
  CLbP = null;
const LbRows = L => (Array.isArray(L) ? L : []).reduce((n, x) => n + ((x && x.it) || []).length, 0);
function LbL() {
  if (LB && LbLd) return Promise.resolve(LB);
  return (
    LbLP ||
    (LbLP = (async () => {
      try {
        let s = (await nt.get(["labs"])).labs || "",
          L = zt(s, null);
        if (s && !Array.isArray(L)) {
          await new Promise(r => setTimeout(r, 1500));
          s = (await nt.raw(["labs"])).labs || "";
          L = zt(s, null);
        }
        let sv = 0;
        const bad = s && !Array.isArray(L);
        if (bad) {
          try {
            localStorage.setItem("tb_labs_raw", s);
          } catch {}
          L = Ca(s, x => x && x.d && Array.isArray(x.it)) || [];
          sv = 1;
        }
        Array.isArray(L) || (L = []);
        if (!s || bad) {
          let bk = null;
          try {
            bk = zt(localStorage.getItem("tb_bk_labs"), null);
          } catch {}
          Array.isArray(bk) && LbRows(bk) > LbRows(L) && ((L = bk.filter(x => x && x.d && Array.isArray(x.it))), (sv = 1));
        }
        let rs = 0;
        if ((await nt.get(["labr"])).labr !== "1") {
          rs = 1;
          const c0 = o.demo ? "" : (await nt.get(["clab"])).clab || "";
          if (!o.demo)
            try {
              L.length && localStorage.setItem("tb_labs_old", JSON.stringify(L));
              c0 && c0 !== "{}" && localStorage.setItem("tb_clab_old", c0);
            } catch {
              rs = 0; /* 23.12: no room for the copy on the phone → nothing is cleared, the next start tries again */
            }
          if (rs && !o.demo) {
            L = [];
            sv = 1;
            CLB = CLB && Object.keys(CLB).length ? CLB : {};
            CLbLd = 1;
            (c0 || Object.keys(CLB).length) && nt.set("clab", JSON.stringify(CLB));
          }
        }
        DvLb(L, "labs") && (sv = 1);
        const pend = LB && !LB._demo && LB.length ? LB : null;
        if (pend) for (const x of pend) L.some(q => q.id === x.id) || (L.push(x), (sv = 1));
        LB = !L.length && o.demo ? LbDemo() : L;
        LbLd = 1;
        sv && !LB._demo && LbSv("");
        rs && nt.set("labr", "1");
        return LB;
      } finally {
        LbLP = null;
      }
    })())
  );
}
// coach-added client studies: the same rule as own ones — a save waits for a successful read (CLbLd), studies added before it are merged in, an unreadable value blocks saving
const CLbOk = c => c && typeof c == "object" && !Array.isArray(c);
function CLbL() {
  if (CLB && CLbLd) return Promise.resolve(CLB);
  return (
    CLbP ||
    (CLbP = (async () => {
      try {
        await LbL();
        if (CLbLd) return CLB;
        let s = (await nt.get(["clab"])).clab || "",
          c = zt(s, null);
        if (s && !CLbOk(c)) {
          await new Promise(r => setTimeout(r, 1500));
          s = (await nt.raw(["clab"])).clab || "";
          c = zt(s, null);
        }
        if (s && !CLbOk(c)) {
          try {
            localStorage.setItem("tb_clab_raw", s);
          } catch {}
          throw new Error("clab-read");
        }
        CLbOk(c) || (c = {});
        let sv = DvCLb(c) ? 1 : 0;
        const pc = CLB;
        if (pc)
          for (const k in pc)
            for (const x of pc[k] || []) {
              const A0 = c[k] || (c[k] = []);
              A0.some(q => q.id === x.id) || (A0.push(x), (sv = 1));
            }
        CLB = c;
        CLbLd = 1;
        CkA("l", CLB) + CiRk(CLB, 0, 1) && (sv = 1);
        CkQ("clab");
        sv && nt.set("clab", JSON.stringify(CLB));
        return CLB;
      } finally {
        CLbP = null;
      }
    })())
  );
}
const LbN = s =>
    String(s ?? "")
      .toLowerCase()
      .replace(/[\s.,()\-–—_:;'"’`*]/g, ""),
  LbK = it => (it[1] || LbN(it[0])) + "|" + LbN(it[3]),
  LbX = v =>
    v === "" || v == null
      ? null
      : ((v = parseFloat(
          String(v)
            .replace(",", ".")
            .replace(/[^\d.\-eE]/g, ""),
        )),
        Number.isFinite(v) ? v : null);
function LbF(v) {
  if (v == null || v === "") return "";
  const n = +v,
    s = String(Math.round(n * 1e4) / 1e4);
  return Q === "en" ? s : s.replace(".", ",");
}
const LbFe = v => (v == null ? "" : typeof v == "string" ? v : LbF(v));
function LbSt(v, lo, hi) {
  return lo != null && lo !== "" && v < +lo
    ? -1
    : hi != null && hi !== "" && v > +hi
      ? 1
      : (lo != null && lo !== "") || (hi != null && hi !== "")
        ? 0
        : null;
}
const LbStT = s => (s === 1 ? LT(LBST.hi) : s === -1 ? LT(LBST.lo) : s === 0.5 ? LT(LBST.wn) : s === 0 ? LT(LBST.ok) : ""),
  LbCls = s => (s === 1 ? "hi" : s === -1 ? "lo" : s === 0.5 ? "wn" : s === 0 ? "ok" : "na");
// ferritin inside the lab range but below 50 ng/mL (= µg/L): «low for training» yellow (owner 08.12; the 35/50 advice of LbFlags)
function LbWs(m, v, lo, hi) {
  const s = LbSt(v, lo, hi);
  return s === 0 && m && m.C && LbBase(m) === "ferritin" && v < 50 ? 0.5 : s;
}
function LbDL(d, sh) {
  try {
    const x = new Date(d + "T12:00:00");
    let t = new Intl.DateTimeFormat(
      Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU",
      sh ? { day: "numeric", month: "short" } : { day: "numeric", month: "long", year: "numeric" },
    ).format(x);
    return t.replace(/\s(р|г)\.$/, "").replace(/\.$/, "");
  } catch {
    return d;
  }
}
function LbRef(lo, hi, u) {
  const L = lo != null && lo !== "",
    Hh = hi != null && hi !== "";
  return L && Hh
    ? LbF(lo) + " – " + LbF(hi) + (u ? " " + u : "")
    : Hh
      ? "< " + LbF(hi) + (u ? " " + u : "")
      : L
        ? "> " + LbF(lo) + (u ? " " + u : "")
        : "";
}
function LbS(who) {
  if (!who) return (LB || []).map(s => ({ ...s, ed: LB._demo ? 0 : "me" }));
  const lc = who.toLowerCase(),
    sn = me(who),
    r = [];
  if (sn && Array.isArray(sn.lb))
    sn.lb.forEach((x, i) => {
      Array.isArray(x) && Array.isArray(x[1]) && r.push({ id: "c" + i, d: String(x[0] || ""), it: x[1], lab: Y(x[2], 40), by: "c" });
    });
  for (const s of (CLB && CLB[lc]) || []) r.push({ ...s, by: "t", ed: "c" });
  return r;
}
const LBC = {
  hemoglobin: ["g/l", { "g/dl": 10, "mmol/l": 16.11 }],
  mchc: ["g/l", { "g/dl": 10 }],
  testosterone_total: ["nmol/l", { "ng/ml": 3.467, "ng/dl": 0.03467, "pg/ml": 0.003467 }],
  testosterone_free: ["pmol/l", { "pg/ml": 3.467, "ng/dl": 34.67, "nmol/l": 1000 }],
  dht: ["nmol/l", { "pg/ml": 0.003443, "ng/ml": 3.443, "ng/dl": 0.03443, "pmol/l": 0.001 }],
  vitamin_d: ["nmol/l", { "ng/ml": 2.496, "ug/l": 2.496 }],
  estradiol: ["pmol/l", { "pg/ml": 3.671, "ng/l": 3.671, "nmol/l": 1000 }],
  progesterone: ["nmol/l", { "ng/ml": 3.18, "ug/l": 3.18 }],
  prolactin: ["ng/ml", { "ug/l": 1, "miu/l": 0.0472 }],
  tsh: ["uiu/ml", { "miu/l": 1 }],
  free_t4: ["pmol/l", { "ng/dl": 12.87, "pg/ml": 1.287 }],
  free_t3: ["pmol/l", { "pg/ml": 1.536 }],
  cortisol: ["nmol/l", { "ng/ml": 2.759, "ug/dl": 27.59, "ug/l": 2.759 }],
  dhea: ["nmol/l", { "ng/ml": 3.467 }],
  dhea_s: ["umol/l", { "ug/dl": 0.02714, "ng/ml": 0.002714 }],
  insulin: ["uiu/ml", { "miu/l": 1, "pmol/l": 0.1667 }],
  glucose: ["mmol/l", { "mg/dl": 0.05551 }],
  cholesterol_total: ["mmol/l", { "mg/dl": 0.0259 }],
  ldl: ["mmol/l", { "mg/dl": 0.0259 }],
  hdl: ["mmol/l", { "mg/dl": 0.0259 }],
  triglycerides: ["mmol/l", { "mg/dl": 0.0113 }],
  creatinine: ["umol/l", { "mg/dl": 88.4, "mmol/l": 1000 }],
  urea: ["mmol/l", { "mg/dl": 0.1665 }],
  uric_acid: ["umol/l", { "mg/dl": 59.48 }],
  bilirubin_total: ["umol/l", { "mg/dl": 17.1 }],
  bilirubin_direct: ["umol/l", { "mg/dl": 17.1 }],
  total_protein: ["g/l", { "g/dl": 10 }],
  albumin: ["g/l", { "g/dl": 10 }],
  crp: ["mg/l", { "mg/dl": 10 }],
  ferritin: ["ng/ml", { "ug/l": 1 }],
  iron: ["umol/l", { "ug/dl": 0.179 }],
  vitamin_b12: ["pmol/l", { "pg/ml": 0.738, "ng/l": 0.738 }],
  folate: ["nmol/l", { "ng/ml": 2.266, "ug/l": 2.266 }],
  calcium: ["mmol/l", { "mg/dl": 0.2495 }],
  magnesium: ["mmol/l", { "mg/dl": 0.4114 }],
};
const LbCK = k => {
    k = String(k || "");
    return /dihydro|^dht$/.test(k)
      ? "dht"
      : /testosteron/.test(k) && /free|vil/.test(k)
        ? "testosterone_free"
        : /free_?t4|ft4|thyroxine_free/.test(k)
          ? "free_t4"
          : /free_?t3|ft3/.test(k)
            ? "free_t3"
            : /free|vil/.test(k)
              ? k
              : /testosteron/.test(k)
                ? "testosterone_total"
                : /progester/.test(k)
                  ? "progesterone"
                  : /prolact/.test(k)
                    ? "prolactin"
                    : /^tsh$|thyrotrop/.test(k)
                      ? "tsh"
                      : /dhea_?s|dheas|sulfat/.test(k)
                        ? "dhea_s"
                        : /^insulin$/.test(k)
                          ? "insulin"
                          : /uric/.test(k)
                            ? "uric_acid"
                            : /^urea$/.test(k)
                              ? "urea"
                              : /bilirubin_?(direct|conj)/.test(k)
                                ? "bilirubin_direct"
                                : /^bilirubin(_total)?$/.test(k)
                                  ? "bilirubin_total"
                                  : /^total_?protein$/.test(k)
                                    ? "total_protein"
                                    : /^albumin$/.test(k)
                                      ? "albumin"
                                      : /^(hs_?)?crp$/.test(k)
                                        ? "crp"
                                        : /^ferritin$/.test(k)
                                          ? "ferritin"
                                          : /^(serum_)?iron$/.test(k)
                                            ? "iron"
                                            : /b12|cobalamin/.test(k)
                                              ? "vitamin_b12"
                                              : /folat|folic/.test(k)
                                                ? "folate"
                                                : /^calcium(_total)?$/.test(k)
                                                  ? "calcium"
                                                  : /^magnesium$/.test(k)
                                                    ? "magnesium"
                                                    : /vitamin_?d|25_?oh|calcidiol/.test(k)
                                                      ? "vitamin_d"
                                                      : /estradiol|^e2$/.test(k)
                                                        ? "estradiol"
                                                        : /cortisol/.test(k)
                                                          ? "cortisol"
                                                          : /^dhea$/.test(k)
                                                            ? "dhea"
                                                            : /glucose/.test(k)
                                                              ? "glucose"
                                                              : /^ldl|ldl_?c/.test(k)
                                                                ? "ldl"
                                                                : /^hdl/.test(k)
                                                                  ? "hdl"
                                                                  : /triglycer/.test(k)
                                                                    ? "triglycerides"
                                                                    : /^(total_)?cholesterol(_total)?$/.test(k)
                                                                      ? "cholesterol_total"
                                                                      : /creatinine/.test(k) && !/clearance|urine/.test(k)
                                                                        ? "creatinine"
                                                                        : k;
  },
  LbU = u => {
    let s = String(u || "")
      .replace(/\s/g, "")
      .replace(/\.$/, "");
    s = s
      .replace(/^Г\/[лl]$/, "10^9/l")
      .replace(/^[ТT]\/[лl]$/, "10^12/l")
      .toLowerCase()
      .replace(/^т\/[лl]$/, "10^12/l")
      .replace(/клітин|клеток|cells/g, "")
      .replace(/gpt\/l|giga\/l/g, "10^9/l")
      .replace(/tpt\/l|tera\/l/g, "10^12/l")
      .replace(/[x×*]?10[\^*]?(9|12)/g, "10^$1")
      .replace(/мкмоль|µmol|μmol|mcmol|mkmol/g, "umol")
      .replace(/мкод|мкед|мкд|мкме|мкмо(?!ль)|µiu|μiu|mciu|miu(?=\/ml)|µu|μu/g, "uiu")
      .replace(/мкг|µg|μg|mcg|mkg/g, "ug")
      .replace(/нмоль/g, "nmol")
      .replace(/пмоль/g, "pmol")
      .replace(/ммоль/g, "mmol")
      .replace(/ммо(?!ль)|мме|mme/g, "miu")
      .replace(/мм\/год|мм\/рок|мм\/ч|mm\/1h|mm\/hr|мм\/h/g, "mm/h")
      .replace(/нг/g, "ng")
      .replace(/пг/g, "pg")
      .replace(/мг/g, "mg")
      .replace(/мл/g, "ml")
      .replace(/дл/g, "dl")
      .replace(/фл/g, "fl")
      .replace(/г\//g, "g/")
      .replace(/л/g, "l")
      .replace(/^(од|ед|ме|iu|u|e|od|ed)\/l$/, "u/l")
      .replace(/^(mu|мод|мед)\/l$/, "miu/l")
      .replace(/^(мо|ме)\/ml$/, "iu/ml");
    return s;
  };
const LBCAN = [
  [/p.?lcr|великих тромбоц|крупных тромбоц|large platelet/, "plcr"],
  [/(^|[^a-z])mchc|мснс|концентрація hb|концентрация hb/, "mchc"],
  [/інсуліноподібн|инсулиноподоб|insulin.?like|(^|[^a-z])igf|іфр|ифр|соматомедин|somatomedin/, "igf1"],
  [/тиреопероксид|thyroid peroxidase|(^|[^a-z])(anti.?)?tpo([^a-z]|$)|ат.{0,4}тпо/, "anti_tpo"],
  [/тироксин.{0,12}(вільн|свобод)|(вільн|свобод).{0,12}тироксин|free.?t(4|hyrox)|(^|[^a-z])ft4/, "free_t4"],
  [/трийодтирон.{0,12}(вільн|свобод)|(вільн|свобод).{0,12}трийодтир|free.?t(3|riiod)|(^|[^a-z])ft3/, "free_t3"],
  [/хоріонічн|хорионич|chorionic|(^|[^a-zа-яіїє])(b.?)?hcg|хгл|хгч/, "hcg"],
  [/фолікулостим|фолликулостим|follicle.?stim|(^|[^a-zа-яіїє])(фсг|fsh)([^a-zа-яіїє]|$)/, "fsh"],
  [/лютеїніз|лютеиниз|ліутеін|luteini|(^|[^a-zа-яіїє])(лг|ліг|lh)([^a-zа-яіїє]|$)/, "lh"],
  [/альфа.?фетопрот|альфафетопрот|alpha.?feto|(^|[^a-zа-яіїє])(афп|afp)([^a-zа-яіїє]|$)/, "afp"],
  [/раково.?ембріон|раково.?эмбрион|carcinoembryonic|(^|[^a-zа-яіїє])(cea|сеа|реа|рэа)([^a-zа-яіїє]|$)/, "cea"],
  [/сечова кислот|мочевая кислот|uric/, "uric_acid"],
  [/(^|[^a-zа-яіїє])(калій|калий|potassium)([^a-zа-яіїє]|$)/, "potassium"],
  [/(^|[^a-zа-яіїє])(натрій|натрий|sodium)([^a-zа-яіїє]|$)/, "sodium"],
  [/(^|[^a-z])shbg|гзсг|гспг|зв.{0,2}язуючий статев|связывающий половые|sex.?hormone.?binding/, "shbg"],
  [/ліпопротеїн.?\(a\)|липопротеин.?\(a\)|lipoprotein.?\(a\)|(^|[^a-z])lp\(a\)/, "lipoprotein_a"],
  [/dhea|дгеа|дгэа|дегідроепіандр|дегидроэпиандр/, "dhea_s"],
  [/прогестер|progester/, "progesterone"],
  [/(^|[^a-zа-яіїє])(інсулін|инсулин|insulin)([^a-zа-яіїє]|$)/, "insulin"],
  [/кольоровий показник|цветовой показатель|colou?r.?index/, "color_index"],
  [/глікован|гліколіз|гликир|гликозил|глікозил|glycat|glycos|hba1c|hb a1c|(^|[^a-z])a1c/, "hba1c"],
  [/індекс.*(пса|psa)|(psa|пса).*(index|індекс)|free_psa_index|psa_ratio/, "psa_index"],
  [/(psa|пса|простат).*(free|вільн|свобод)|free.?psa/, "psa_free"],
  [/\bpsa\b|\bпса\b|простат/, "psa_total"],
  [/hdl|лпвщ|високої щільн|высокой плотн|high.?density.?lipo/, "hdl"],
  [/ldl|лпнщ|low.?density.?lipo|низької щільності \(|низької щільності$|низкой плотн|ліпопротеїд.*низьк|липопротеид.*низк/, "ldl"],
  [/атероген|atherogen/, "atherogenic_index"],
  [/тригліц|триглиц|triglycer/, "triglycerides"],
  [/холестер|cholesterol/, "cholesterol_total"],
  [/(^|[^a-zа-яіїє])(alt|алт)([^a-zа-яіїє]|$)|аланін|аланин|alanine/, "alt"],
  [/(^|[^a-zа-яіїє])(ast|аст)([^a-zа-яіїє]|$)|аспартат|aspartate/, "ast"],
  [/(^|[^a-z])(ggt|ggtp)([^a-z]|$)|ггт|глутаміл|глутамил|glutamyl/, "ggt"],
  [/білірубін.*(прям|direct)|билирубин.*прям|direct_bilirubin|bilirubin_direct/, "bilirubin_direct"],
  [/білірубін|билирубин|bilirubin/, "bilirubin_total"],
  [/кліренс|клиренс|clearance/, ""],
  [/креатинін|креатинин|creatinin/, "creatinine"],
  [/сечовин|мочевин|(^|[^a-z])urea|bun/, "urea"],
  [/загальний білок|общий белок|total.?protein/, "total_protein"],
  [/аміл|амил|amylase/, "amylase"],
  [/глюкоз|glucose/, "glucose"],
  [/(^|[^a-z])crp|срб|реактивн|reactive/, "crp"],
  [/гомоцист|homocyst/, "homocysteine"],
  [/ферит|ferritin/, "ferritin"],
  [/(^|[^a-z])tsh|ттг|тиреотроп|thyrotrop/, "tsh"],
  [/пролакт|prolact/, "prolactin"],
  [/естрад|эстрад|estrad/, "estradiol"],
  [/дигідротест|дигидротест|dihydrotest|(^|[^a-z])dht([^a-z]|$)|(^|[^a-zа-яіїє])дгт([^a-zа-яіїє]|$)/, "dht"],
  [/тестост.*(вільн|свобод|free)|free.?testost/, "testosterone_free"],
  [/тестост|testost/, "testosterone_total"],
  [/вітамін.?d|витамин.?d|vitamin.?d|25.?oh/, "vitamin_d"],
  [/(^|[^a-z])lhd|низька щільність гемоглобіну|низкая плотность гемоглобина/, "lhd"],
  [/(^|[^a-z])maf|мікроцитарн|микроцитарн/, "maf"],
  [/nrbc|ядровмісн|ядросодерж/, "nrbc"],
  [/(^|[^a-z])nlr|нейтрофільно-лімф|нейтрофильно-лимф/, "nlr"],
  [/(^|[^a-z])esr|шое|соэ|осідання|оседания/, "esr"],
  [/mchc|середня концентрація гемоглобіну|средняя концентрация гемоглобина|mean corpuscular h(a)?emoglobin concentration/, "mchc"],
  [/(^|[^a-z])mch([^a-z]|$)|середній вміст гемоглобіну|среднее содержание гемоглобина|mean corpuscular h(a)?emoglobin/, "mch"],
  [/(^|[^a-z])mcv|середній об.{0,2}єм еритроц|средний объем эритроц|mean corpuscular volume|mean cell volume/, "mcv"],
  [/rdw.?sd|стандартне відхил|стандартное отклон|distribution width.{0,4}sd/, "rdw_sd"],
  [/rdw|ширина розподіл.{0,6} еритроц|ширина распредел.{0,6} эритроц|red (blood )?cell distribution/, "rdw_cv"],
  [/(^|[^a-z])mpv|середній об.{0,2}єм тромбоц|средний объем тромбоц|mean platelet volume/, "mpv"],
  [/(^|[^a-z])pdw|ширина розподіл.{0,8}тромбоц|ширина распредел.{0,8}тромбоц|platelet distribution/, "pdw"],
  [/тромбокрит|thrombocrit|plateletcrit|(^|[^a-z])pct([^a-z]|$)/, "pct"],
  [/тромбоцит|platelet|(^|[^a-z])plt/, "platelets"],
  [/гемоглобін|гемоглобин|hemoglobin|haemoglobin|(^|[^a-z])hgb|(^|[^a-z])hb([^a-z]|$)/, "hemoglobin"],
  [/гематокрит|hematocrit|(^|[^a-z])hct|(^|[^a-z])ht([^a-z]|$)/, "hematocrit"],
  [/незріл.{0,4} гранул|незрел.{0,4} гранул|immature gran|(^|[^a-z])ig([^a-z]|$)/, "ig"],
  [/загальн.{0,3} нейтро|общ.{0,3} нейтро/, "neutrophils"],
  [/паличкояд|палочкояд|band/, "neutrophils_band"],
  [/сегментояд|сегментоя|segment/, "neutrophils_seg"],
  [/нейтроф|neutroph|(^|[^a-z])neu([^a-z]|$)/, "neutrophils"],
  [/лімфоц|лимфоц|lymph/, "lymphocytes"],
  [/моноц|monoc/, "monocytes"],
  [/еозин|эозин|eosin/, "eosinophils"],
  [/базоф|basoph/, "basophils"],
  [/еритроцит|эритроцит|(^|[^a-z])rbc|erythrocyte/, "rbc"],
  [/лейкоцит|(^|[^a-z])wbc|leukocyte/, "wbc"],
];
function LbCan(k, n, u) {
  const s = (String(n || "") + " " + String(k || "").replace(/_/g, " ")).toLowerCase().replace(/ё/g, "е");
  for (const [r, c] of LBCAN) if (r.test(s)) return c === "rdw_cv" && /^(fl|фл)$/i.test(String(u || "").trim()) ? "rdw_sd" : c || null;
  return null;
}
const LBUL = {
    "g/l": ["г/л", "g/L"],
    "g/dl": ["г/дл", "g/dL"],
    "nmol/l": ["нмоль/л", "nmol/L"],
    "pmol/l": ["пмоль/л", "pmol/L"],
    "mmol/l": ["ммоль/л", "mmol/L"],
    "umol/l": ["мкмоль/л", "µmol/L"],
    "ng/ml": ["нг/мл", "ng/mL"],
    "ng/dl": ["нг/дл", "ng/dL"],
    "pg/ml": ["пг/мл", "pg/mL"],
    "mg/dl": ["мг/дл", "mg/dL"],
    "ug/dl": ["мкг/дл", "µg/dL"],
    "ug/l": ["мкг/л", "µg/L"],
    "ng/l": ["нг/л", "ng/L"],
    "mg/l": ["мг/л", "mg/L"],
    "miu/l": ["мМО/л", "mIU/L"],
    "uiu/ml": ["мкМО/мл", "µIU/mL"],
    "miu/ml": ["мМО/мл", "mIU/mL"],
    "iu/ml": ["МО/мл", "IU/mL"],
    "fl": ["фл", "fL"],
    "pg": ["пг", "pg"],
  },
  LbUL = n => (LBUL[n] || [n, n])[Q === "en" ? 1 : 0],
  LbPS = () => (o.lwho ? "tb_lbuc" : "tb_lbu"),
  LbPK = k => (o.lwho ? o.lwho.toLowerCase() + "|" + k : k),
  LbPref = () => {
    try {
      return JSON.parse(localStorage.getItem(LbPS()) || "{}") || {};
    } catch {
      return {};
    }
  },
  LbR = x => {
    const a0 = Math.abs(x),
      q0 = a0 >= 100 ? 10 : a0 >= 1 ? 100 : 1e3;
    return Math.round(x * q0) / q0;
  };
function LbPD(m, p) {
  const same = !m.C || p.un === m.du,
    cv = x => (x == null ? null : same ? x : LbR(x / m.f));
  return {
    lab: p.lab,
    d: p.d,
    v: same ? p.ov : cv(p.v),
    lo: same ? p.olo : cv(p.lo),
    hi: same ? p.ohi : cv(p.hi),
    un: p.un,
    ov: p.ov,
    ou: p.ou,
    sid: p.sid,
    j: p.j,
    ed: p.ed,
    by: p.by,
  };
}
const LBUP = {
  "mm/h": ["мм/ч", "мм/год", "mm/h"],
  "u/l": ["Ед/л", "Од/л", "U/L"],
  "10^12/l": ["×10¹²/л", "×10¹²/л", "×10¹²/L"],
  "10^9/l": ["×10⁹/л", "×10⁹/л", "×10⁹/L"],
  "umol/l": ["мкмоль/л", "мкмоль/л", "µmol/L"],
  "mmol/l": ["ммоль/л", "ммоль/л", "mmol/L"],
}; // unit label of a marker without conversion: LBUP (uk/ru/en), else LBUL, else as on the sheet (en showed «мМО/мл», 09.12)
const LbUD = (un, C, raw) => (!un ? "" : !C && LBUP[un] ? LT(LBUP[un]) : !C && LBUL[un] ? LbUL(un) : raw || "");
function LbUE(it, k0) {
  let u = LbU(it[3]);
  if (/^(atherogenic_index|nlr|psa_index)$/.test(k0)) return "";
  const C = LBC[LbCK(k0)];
  C && u === "mmol/l" && C[0] === "umol/l" && LbX(it[2]) >= 1 && (u = "umol/l");
  return u;
}
function LbKey(it, M) {
  const k0 = LbCan(it[1], it[0], it[3]) || it[1] || (M && M._a && M._a.get(LbN(it[0]))) || "",
    ck = LbCK(k0),
    C = LBC[ck],
    un = LbUE(it, k0);
  return C && (un === C[0] || C[1][un]) ? ck : (k0 || LbN(it[0])) + "|" + un;
}
function LbM(S) {
  const M = new Map();
  M._a = new Map();
  for (const s of S) for (const it of s.it || []) it[1] && M._a.set(LbN(it[0]), it[1]);
  for (const s of S)
    (s.it || []).forEach((it, j) => {
      const v = LbX(it[2]);
      if (v == null) return;
      const key = LbKey(it, M),
        C = LBC[key] || null,
        un = LbUE(it, LbCan(it[1], it[0], it[3]) || it[1] || M._a.get(LbN(it[0])) || ""),
        f = C ? (un === C[0] ? 1 : C[1][un]) : 1;
      let m = M.get(key);
      m || ((m = { k: key, n: it[0], u: LbUD(un, C, it[3]), C, us: new Set(), p: [] }), M.set(key, m));
      m.us.add(un);
      const lo = LbX(it[4]),
        hi = LbX(it[5]),
        dq = m.p.find(q => q.d === s.d && Math.abs(q.v - v * f) <= Math.abs(v * f) * 1e-6 + 1e-9);
      if (dq) {
        (dq.dup || (dq.dup = [])).push(s.id + "~" + j);
        return;
      }
      m.p.push({
        d: s.d,
        v: v * f,
        lo: lo == null ? null : lo * f,
        hi: hi == null ? null : hi * f,
        ov: v,
        olo: lo,
        ohi: hi,
        ou: LbUD(un, C, it[3]),
        un,
        lab: s.lab || "",
        sid: s.id,
        j,
        ed: s.ed,
        by: s.by,
      });
    });
  for (const m of M.values()) {
    m.p.sort((x, z) => (x.d < z.d ? -1 : x.d > z.d ? 1 : 0));
    const l = m.p[m.p.length - 1],
      ls = S.find(s => s.id === l.sid),
      li = ls && ls.it && ls.it[l.j];
    m.l = l;
    li && li[0] && (m.n = li[0]);
    if (m.C) {
      const pr = LbPref()[LbPK(m.k)];
      m.du = pr && (pr === m.C[0] || m.C[1][pr]) ? pr : l.un;
      m.f = m.du === m.C[0] ? 1 : m.C[1][m.du];
      m.u = LbUL(m.du);
    } else ((m.f = 1), (m.du = l.un), (m.u = l.ou || m.u));
  }
  return M;
}
function LbInd(s) {
  return '<span class="lbi lb' + LbCls(s) + '" aria-hidden="true"><i></i><i></i><i></i></span>';
}
