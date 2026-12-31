const ia = Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU",
  Ha = [
    ["uk", "Українська"],
    ["ru", "Русский"],
    ["en", "English"],
  ];
document.documentElement.lang = Q;
const se = ht && B.isVersionAtLeast && B.isVersionAtLeast("6.9") ? B.CloudStorage : null,
  Wn = {},
  Ta = 2e3,
  Lt = "@@ch:",
  Ce = {},
  Ie = {},
  xn = (t, e, n) => (e ? t + "__" + e + "_" + n : t + "__" + n),
  es = t => {
    const e = t.slice(Lt.length),
      n = e.indexOf(":");
    return n < 0 ? { n: +e || 0, g: "" } : { n: +e.slice(0, n) || 0, g: e.slice(n + 1) };
  },
  $s = t =>
    new Promise(e => {
      let n = 0;
      const s = i => {
        n || ((n = 1), e(i));
      };
      try {
        se.getItems(t, (i, l) => s(i ? null : l || {}));
      } catch {
        s(null);
      }
      setTimeout(() => s(null), 12e3);
    }),
  Ut = async t => {
    if (!t.length) return {};
    for (let e = 0; e < 4; e++) {
      const n = await $s(t);
      if (n) return n;
      await new Promise(s => setTimeout(s, 600 * (e + 1)));
    }
    throw new Error("cloud-read");
  },
  xe = {};
let kt = 0;
const ns = (t, e) =>
    new Promise(n => {
      let s = 0;
      const i = l => {
        s || ((s = 1), n(l));
      };
      try {
        se.setItem(t, e, (l, r) => {
          l ? ((CsWE = String(l).slice(0, 60)), (CsWK = t)) : r === !1 && ((CsWE = "false"), (CsWK = t));
          i(!l && r !== !1);
        });
      } catch (x) {
        ((CsWE = "throw " + String((x && x.message) || x).slice(0, 40)), (CsWK = t), i(!1));
      }
      setTimeout(() => {
        (s || ((CsWE = "timeout"), (CsWK = t)), i(!1));
      }, 12e3);
    }),
  /* s = the running write of ss: a repeated write of the key itself looks at the cloud first (CqSf); chunks have names of their own, nobody else writes them */
  kn = async (t, e, s) => {
    for (let n = 0; n < 3; n++) {
      if (n && s && (await CqSf(t, s)) !== 1) return !1;
      if (await ns(t, e)) return !0;
      await new Promise(s => setTimeout(s, 700 * (n + 1)));
    }
    return !1;
  };
async function as(t, e, n, S) {
  const s = Ce[t] || 0,
    i = Ie[t] || "",
    l = () => {
      for (let r = 0; r < s; r++) se.removeItem(xn(t, i, r), () => {});
    };
  if (e.length > Ta) {
    const r = Math.ceil(e.length / Ta),
      c = [];
    for (let h = 0; h < r; h++) c.push(e.slice(h * Ta, (h + 1) * Ta));
    n.g || ((n.at = Date.now()), (n.g = n.at.toString(36).slice(-6) + (Math.random().toString(36) + "00").slice(2, 4)), OsOw(n.g));
    const T0 = Date.now();
    const p = n.g,
      d = [];
    for (let h = 0; h < r; h++) n.has(h) || d.push(h);
    let u = !1;
    for (let h = 0; h < d.length; h += 6) {
      const m = d.slice(h, h + 6);
      if (
        ((await Promise.all(m.map(b => kn(xn(t, p, b), c[b])))).forEach((b, v) => {
          b ? n.add(m[v]) : (u = !0);
        }),
        u)
      )
        break;
    }
    if (u) return !1;
    /* the phone slept in the middle of the write: another phone's cleanup may take chunks older than an hour (OsNew) → a new generation */
    if (Date.now() - n.at > 18e5) return (n.clear(), (n.g = ""), !1);
    /* the chunks took long: the cloud may hold a newer value by now */
    if (Date.now() - T0 > 3e3 && (await CqSf(t, S)) !== 1) return !1;
    n.hd = 1;
    return (await kn(t, Lt + r + ":" + p, S)) ? (l(), (Ce[t] = r), (Ie[t] = p), CpS(t, p, e), !0) : !1;
  }
  return (await kn(t, e, S)) ? (l(), (Ce[t] = 0), (Ie[t] = ""), CpD(t), !0) : !1;
}
function ss(t, e) {
  const n = xe[t];
  if (n) return ((n.next = e), (n.nat = Date.now()), (n.dead = 0), n.wait);
  const s = (xe[t] = { next: null, dead: 0, at: Date.now() });
  return (s.wait = (async () => {
    let i = e,
      l = 0,
      r = (s.r = new Set()),
      c = !1,
      q = 1;
    const wt = () => new Promise(d => setTimeout(d, 4e3 * l)),
      /* the next value takes the place of i; chunks of a value no header was ever written for go away at once */
      nx = () => {
        OsDr(t, r);
        ((i = s.next), (s.next = null), (l = 0), (r = s.r = new Set()));
        ((s.at = s.nat), (s.ct = 0), (s.nw = 1));
      };
    for (;;) {
      s.nw = 0;
      CqSn(t, i);
      /* a removal of this key is still on its way: the write goes after it */
      RmQ[t] && (await RmQ[t]);
      /* the cloud did not answer before this write (SyPre): it is asked again first */
      const p = s.dead || SyNo.delete(t) ? !1 : await as(t, i, r, s);
      if (s.dead) {
        RmK(t);
        if (p) {
          for (let d = 0; d < (Ce[t] || 0); d++) se.removeItem(xn(t, Ie[t] || "", d), () => {});
          ((Ce[t] = 0), (Ie[t] = ""));
        }
        break;
      }
      if (p) {
        PkB[t] = PlH(i);
        if (s.next != null) {
          nx();
          continue;
        }
        c = !0;
        break;
      }
      /* 24.12: a refused write is repeated only while the cloud holds what it held before it. Before, the old value was sent blindly for up to 1.5 minutes and went over what another device had written meanwhile */
      if (s.next != null) nx();
      else if (++l <= 5) await wt();
      for (q = -1; l <= 5 && !s.dead && (q = await CqSf(t, s)) < 0;) ++l <= 5 && (await wt());
      if (s.dead) {
        OsDr(t, r);
        break;
      }
      /* a change made a moment ago wins, as with a good connection: not tried yet, or the other text was met within 5 s of it. The other device's text goes to the quarantine. A change that waited for the network yields (CqL) */
      if (q === 0 && SyK.test(t) && t in Wn && t in SyTx)
        (s.nw || s.next != null || s.ct - s.at < 5e3) && CqF.add(t); /* both lists are joined by CqL */
      else if (q === 0 && !/^pk(_|$)/.test(t) && (s.nw || s.next != null || s.ct - s.at < 5e3)) {
        CqLdf(t, s.o, s.next != null ? s.next : i);
        CqSn(t, s.o);
        s.ct = 0;
        q = 1;
      }
      if (q !== 1) {
        OsDr(t, r);
        q < 0 && zs(t);
        break;
      }
      s.next != null && nx();
    }
    delete xe[t];
    /* another device wrote meanwhile: CqL compares and decides */
    q === 0 && setTimeout(() => CqL(1), 300);
    return c;
  })());
}
const _a = t => {
    /* a running write removes the key itself when it ends */
    xe[t] ? ((xe[t].next = null), (xe[t].dead = 1)) : RmK(t);
    const e = Ce[t] || 0;
    for (let n = 0; n < e; n++) se.removeItem(xn(t, Ie[t] || "", n), () => {});
    ((Ce[t] = 0), (Ie[t] = ""), CpD(t));
  },
  he = {},
  De = {};
let Vn = null,
  ee = null;
const la = () => {
    const t = {};
    for (const e in he) (t[he[e]] = t[he[e]] || []).push(e);
    return ss("pk", JSON.stringify(t));
  },
  qe = t => ss("pk_" + t, JSON.stringify(De[t] || {}));
async function wi(F) {
  if (!se || ee || o.demo) return;
  const t = F ? 40 : 250,
    e = 30,
    n = {};
  (o.hist.slice(t).forEach(i => {
    n["w_" + i.id] = i;
  }),
    o.reps.slice(t).forEach(i => {
      n["r_" + i.id] = i;
    }));
  const s = Object.keys(n).filter(i => !(i in he) && !xe[i] && !CqT.has(i));
  if (!(s.length < (F ? 30 : 60))) {
    ee = new Set();
    try {
      /* 24.12: the map is taken from the cloud first, or the packs another device made meanwhile would drop out of it */
      const M = await CqPm();
      for (let i = s.length; M && i--;) s[i] in he && s.splice(i, 1);
      for (let i = 0; (M && s.length && i + e <= s.length) || (M && i < s.length && i === 0); i += e) {
        /* changed or deleted since the packing began: next time */
        const l = s.slice(i, i + e).filter(d => !ee.has(d)),
          r = Date.now().toString(36) + (i / e).toString(36),
          c = {};
        if (!l.length) continue;
        for (const d of l) c[d] = JSON.stringify(n[d]);
        if (((De[r] = c), !(await qe(r)))) {
          (delete De[r], _a("pk_" + r));
          break;
        }
        for (const d of l) he[d] = r;
        if (!(await la())) {
          for (const d of l) delete he[d];
          (delete De[r], _a("pk_" + r));
          break;
        }
        /* changed or deleted while its pack was being written: the pack holds the old text, the change waits on the phone and CqL puts it into the pack (24.12: a refused second write lost it) */
        for (const d of l)
          if (ee.has(d)) {
            CqG(d) || (CqB[d] = PlH(c[d]));
            CqS(d, d in Wn ? Wn[d] : null);
            CqSn(d, c[d]);
          }
        for (const d of l) (d in c && (CqB[d] = PlH(c[d])), _a(d));
        for (const d of l) ee.delete(d);
      }
    } catch (e) {
      ErB(e);
    }
    ee = null;
    CqT.size && CqL(1);
  }
} /* 20.12 (coach «Ілонка» vanished): CloudStorage refused every write for days (Telegram keeps ≤1024 keys; orphan chunks of plans/cl were never removed),
   so each restart loaded the old cloud copy. Now a write that gives up: the reason goes to /errors, orphan chunks are removed (os(1)) and the key is written again. */
let CsWE = "",
  CsWT = 0,
  CsWK = "";
const CsWF = new Set();
const CsWB = () => {
  try {
    return Date.now() - (+localStorage.getItem("tb_csf") || 0) < 12096e5;
  } catch {
    return !1;
  }
};
function zs(k) {
  k && CsWF.add(k);
  try {
    localStorage.setItem("tb_csf", String(Date.now()));
  } catch {}
  Date.now() - CsWT > 6e5 && ((CsWT = Date.now()), setTimeout(() => PrR().then(ok => ok && os(1)), 500));
  zs0(CqH(k));
}
function zs0(J) {
  const t = Date.now();
  if (!(t - kt < 6e4)) {
    kt = t;
    try {
      tt(
        a(
          J === !0
            ? "Сохранено на телефоне. В облако Telegram отправим чуть позже."
            : "Не удалось сохранить данные. Проверьте интернет и повторите действие.",
        ),
      );
    } catch {}
  }
}
const xo = () => Object.keys(xe).length + Object.keys(SyQ).length;
async function DxC() {
  const D = {};
  if (se && se.getKeys) {
    /* no list of keys → no file: a part of the data must not look like all of it (24.12) */
    const ks = await BrKeys();
    if (!ks || (!ks.length && (o.hist.length || o.plans.length || BrKn().length))) throw new Error("cloud-read");
    await nt.get(["cfg"]);
    const L = new Set(ks.filter(k => !k.includes("__") && !/^pk(_|$)/.test(k)));
    for (const k in he) L.add(k);
    for (const k of CqK()) L.add(k);
    const A = [...L];
    for (let i = 0; i < A.length; i += 40) Object.assign(D, await nt.get(A.slice(i, i + 40)));
  } else
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      k && k.startsWith("tb_") && (D[k.slice(3)] = localStorage.getItem(k));
    }
  const O = {};
  for (const k of Object.keys(D).sort()) {
    let v = D[k];
    if (v == null || v === "") continue;
    try {
      v = JSON.parse(v);
    } catch {}
    O[k] = v;
  }
  /* plans not sent to the cloud yet: the file has what the person sees (24.12, owner's list of 7, item 5); another device's newer list goes next to it */
  if (se && (xe.plans || CqH("plans"))) {
    const m = zt(localStorage.getItem("tb_bk_pt"), null),
      C0 = D.plans || "",
      mine = "plans" in Wn ? String(Wn.plans) : BkG("plans"),
      ok = "plans" in Wn || (m && m.u === PjU() && PlH(mine) === m.n);
    if (ok && mine && mine !== C0) {
      O.plans = zt(mine, []);
      C0 && PlH(C0) !== PlC && !(m && [].concat(m.h).includes(PlH(C0))) && (O.plans_cloud = zt(C0, C0));
    }
  }
  const U = se ? [...new Set([...CqK(), ...Object.keys(xe).filter(k => !/^pk/.test(k)), ...(CqH("plans") ? ["plans"] : [])])].sort() : [];
  Array.isArray(O.cl) &&
    (O.cl = O.cl.map(c => (c && typeof c == "object" ? { ...c, ...(c.sh && { sh: "•" }), ...(c.bk && { bk: { ...c.bk, k: "•" } }) } : c)));
  /* access tokens inside the quarantined records too, whole or as text */
  O.quar && (O.quar = zt(JSON.stringify(O.quar).replace(/(\\*"sh\\*":\s*\\*")[^"\\]+/g, "$1•"), []));
  return {
    app: "Million",
    v: Hi,
    at: new Date().toISOString(),
    lang: Q,
    coach: !!(typeof Se == "function" && Se()),
    ...(U.length ? { unsent: U } : {}),
    data: O,
  };
}
/* lost plans from the chunks of older generations. No answer of the cloud → throws «cloud-read» and is not marked as done (24.12): the next start tries again */
async function Us(t) {
  if (!se || !se.getKeys || o.demo) return 0;
  const K = await BrKeys();
  if (!K || (!K.length && (o.plans.length || BrKn().length))) throw new Error("cloud-read");
  const n = K.filter(p => /^plans__/.test(p)),
    s = {},
    X = [];
  for (const p of n) {
    const d = p.slice(7),
      u = /^(?:([A-Za-z0-9]+)_)?(\d+)$/.exec(d);
    u && ((s[u[1] || ""] = s[u[1] || ""] || {})[+u[2]] = p);
  }
  const i = p => p && typeof p.date == "string" && Array.isArray(p.items) && p.id,
    l = new Map();
  let H = 0;
  /* plans not sent yet: the list in the cloud and the chunks of this phone's own writes are older than the phone's list, a plan deleted here would come back from them */
  const Q1 = CqH("plans");
  for (const p of Object.keys(s)) {
    if (Q1 && (p === (Ie.plans || "") || OsOw(p, 1))) continue;
    const d = Object.keys(s[p])
        .map(Number)
        .sort((m, f) => m - f),
      u = await Ut(d.map(m => s[p][m]));
    /* runs of neighbouring chunks, each read apart: a plan is never glued from two halves (24.12) */
    let f = -2;
    for (const m of d) {
      const x = u[s[p][m]];
      if (!x) {
        H = 1;
        continue;
      }
      (m === f + 1 ? (X[X.length - 1].x += x) : X.push({ x, f: !m }), (f = m));
    }
  }
  if (H) {
    /* a chunk from the list came empty: asked again on the next starts, the third time what is there is taken */
    let c = 0;
    try {
      ((c = (+localStorage.getItem("tb_precn") || 0) + 1), localStorage.setItem("tb_precn", String(c)));
    } catch {}
    if (c && c < 3) throw new Error("cloud-read");
  }
  for (const p of X) for (const m of BrOb(p.x, p.f, i)) l.has(m.id) || l.set(m.id, m);
  try {
    for (const p of BkR("plans", new Set([...l.keys(), ...o.plans.map(p => p.id)]), i) || []) l.has(p.id) || l.set(p.id, p);
  } catch (e) {
    ErB(e);
  }
  const r = new Set(o.plans.map(p => p.id));
  let c = 0;
  for (const p of l.values()) !r.has(p.id) && !(p.done && p.who) && (p.items.forEach(Co), o.plans.push(p), c++);
  c ? (jt(), A(), tt(a("Восстановлено планов: ") + c)) : t && tt(a("Сохранённых частей списка планов не найдено"));
  try {
    (localStorage.setItem("tb_prec", "1"), localStorage.removeItem("tb_precn"));
  } catch {}
  return c;
}
/* the search for lost plans runs once per phone and before a cleanup, which removes the chunks it reads; → false = the cloud did not answer, later again */
async function PrR() {
  try {
    localStorage.getItem("tb_prec") || (await Us(!1));
    return !0;
  } catch {
    return !1;
  }
}
/* generations started by this phone (the last 60): only they may be cleaned while younger than an hour */
function OsOw(g, get) {
  try {
    const L = zt(localStorage.getItem("tb_mg"), null),
      R = Array.isArray(L) ? L : [];
    if (get) return R.includes(g);
    localStorage.setItem("tb_mg", JSON.stringify([...R, g].slice(-60)));
  } catch {}
  return !1;
}
/* chunks of a write given up before its header was sent */
function OsDr(t, r) {
  if (r.g && !r.hd && r.g !== Ie[t]) for (const h of r) se.removeItem(xn(t, r.g, h), () => {});
}
/* a generation starts with its time (6 base-36 digits of Date.now(), 25 days a turn): younger than an hour = another phone may be writing it right now */
function OsNew(g) {
  if (!/^[a-z0-9]{8}$/.test(g || "")) return !1;
  const T = 36 ** 6,
    a = (((Date.now() - parseInt(g.slice(0, 6), 36)) % T) + T) % T;
  return a < 36e5 || a > T - 36e5;
}
function os(F) {
  if (!(!se || !se.getKeys || o.demo)) {
    try {
      if (!F) {
        if ((localStorage.getItem("tb_house") || "") >= mt()) F = 3;
        else localStorage.setItem("tb_house", mt());
      }
    } catch {
      return;
    }
    try {
      se.getKeys(async (t, e) => {
        if (!(t || !Array.isArray(e)))
          try {
            const PC = F === 1 || e.length > 600;
            const KG = {},
              NH = {};
            for (const c of e) {
              const d = c.indexOf("__"),
                g = d > 0 ? c.slice(0, d).replace(/_[A-Za-z0-9-]+$/, "_*") + "~" : c.replace(/_.*$/, "_*");
              KG[g] = (KG[g] || 0) + 1;
            }
            const KS = Object.entries(KG)
              .sort((x, y) => y[1] - x[1])
              .slice(0, 5)
              .map(x => x[0] + x[1])
              .join(" ");
            const HH = (await $s(["plans", "cl"])) || {},
              HG = u => {
                const t = HH[u];
                return typeof t !== "string" || (!t && e.includes(u)) ? null : t.startsWith(Lt) ? es(t) : { n: 0, g: "" };
              };
            const n = q(dt(new Date(), -21)),
              s = e.filter(c => {
                const p = /^eatt?_(\d{4}-\d{2}-\d{2})(?:__[A-Za-z0-9_]+)?$/.exec(c);
                if (p && p[1] < n) return !0;
                const d = c.indexOf("__");
                if (d > 0) {
                  const u = c.slice(0, d),
                    h = c.slice(d + 2);
                  if (u in Ce && (!xe[u] || PC)) {
                    const P2 = u === "plans" || u === "cl",
                      hg = P2 ? HG(u) : null;
                    if (P2 && !hg) return !1;
                    const m = P2 ? hg.g || "" : Ie[u] || "",
                      f = /^(?:([A-Za-z0-9]+)_)?(\d+)$/.exec(h);
                    if (
                      f &&
                      ((f[1] || "") !== m || +f[2] >= (P2 ? +hg.n || 0 : Ce[u] || 0)) &&
                      (!P2 || (f[1] || "") !== (Ie[u] || "") || +f[2] >= (Ce[u] || 0)) &&
                      !(xe[u] && xe[u].r && (f[1] || "") === xe[u].r.g)
                    ) {
                      /* 24.12: also when the store is full: another phone may be writing these chunks, its header comes last */
                      if (OsNew(f[1]) && !(PC && OsOw(f[1], 1))) return !1;
                      if (P2) return !0;
                      /* 24.12: this phone may not know the newest generation: the header decides below */
                      (NH[u] = NH[u] || []).push(c);
                    }
                  }
                }
                return /^[wr]_/.test(c) && c.split("__")[0] in he && !xe[c.split("__")[0]];
              });
            for (let H = Object.keys(NH), i = 0; i < H.length; i += 40) {
              const v = await $s(H.slice(i, i + 40));
              if (!v) break;
              for (const u of H.slice(i, i + 40)) {
                /* an empty answer about a key the cloud lists proves nothing */
                if (typeof v[u] !== "string" || (!v[u] && e.includes(u))) continue;
                const m = v[u].startsWith(Lt) ? es(v[u]) : { n: 0, g: "" };
                for (const c of NH[u]) {
                  const f = /^(?:([A-Za-z0-9]+)_)?(\d+)$/.exec(c.slice(u.length + 2));
                  ((f[1] || "") !== m.g || +f[2] >= m.n) && s.push(c);
                }
              }
            }
            /* 21.12 (owner's phone: 1050 keys stayed after the cleanup): chunks whose base key is gone or was not read this session (old days, deleted keys) — base missing → orphan; base present → its meta says which generation is live */ if (
              PC
            ) {
              const B = new Set(e),
                N = {};
              for (const c of e) {
                const d = c.indexOf("__");
                if (d <= 0) continue;
                const u = c.slice(0, d);
                if (u in Ce || xe[u]) continue;
                const gn = (/^([A-Za-z0-9]+)_\d+$/.exec(c.slice(d + 2)) || [])[1];
                if (OsNew(gn) && !OsOw(gn, 1)) continue;
                if (!B.has(u)) {
                  s.push(c);
                  continue;
                }
                (N[u] = N[u] || []).push(c);
              }
              const U = Object.keys(N);
              for (let i = 0; i < U.length; i += 40) {
                const v = await $s(U.slice(i, i + 40));
                if (!v) break;
                for (const u of U.slice(i, i + 40)) {
                  const t = v[u];
                  if (!t || typeof t !== "string" || xe[u]) continue;
                  const m = t.startsWith(Lt) ? es(t) : null;
                  for (const c of N[u]) {
                    const f = /^(?:([A-Za-z0-9]+)_)?(\d+)$/.exec(c.slice(u.length + 2));
                    f && (!m || (f[1] || "") !== m.g || +f[2] >= m.n) && !s.includes(c) && s.push(c);
                  }
                }
              }
            }
            /* 21.12 (owner: 1050 → 1000 keys, 771 of them plans chunks): removal was fired as dozens of parallel calls and not checked — now in turn, 20 keys a call, each answer awaited (≤15 s), then the keys are counted again for the report */ let RmN = 0;
            for (let c = 0; c < s.length; c += 20) {
              const b = s.slice(c, c + 20);
              await new Promise(w => {
                let d = 0;
                const f = v => {
                    d || ((d = 1), clearTimeout(T), v && (RmN += b.length), w());
                  },
                  T = setTimeout(() => f(!1), 15e3);
                try {
                  se.removeItems ? se.removeItems(b, (x, ok) => f(!x && ok !== !1)) : (b.forEach(q => se.removeItem(q, () => {})), f(!0));
                } catch {
                  f(!1);
                }
              });
            }
            /* 30.12 (owner): the daily check called itself «cloud-save ?» on every store above 300 keys although nothing had failed. Only a write that gave up (F=1) is «cloud-save»; the size of the store is told as «cloud-keys» from 800 keys (Telegram keeps ≤1024) */
            if (F === 1 || (F !== 3 && e.length >= 800)) {
              const e2 = await new Promise(w => {
                let d = 0;
                const T = setTimeout(() => {
                  d || ((d = 1), w(null));
                }, 15e3);
                try {
                  se.getKeys((x, y) => {
                    d || ((d = 1), clearTimeout(T), w(x ? null : y));
                  });
                } catch {
                  w(null);
                }
              });
              ErR(
                (F === 1 ? "cloud-save " + ErC(CsWE || "no answer", 60) : "cloud-keys") +
                  " keys " +
                  Math.round(e.length / 50) * 50 +
                  " rm " +
                  RmN +
                  "/" +
                  s.length +
                  " now " +
                  (e2 ? e2.length : "?") +
                  " " +
                  KS +
                  " pl " +
                  o.plans.length +
                  "/" +
                  Math.round(String(Wn.plans || "").length / 1e3) +
                  "k" +
                  (F === 1 && CsWK ? " k:" + CsWK.replace(/__.*$/, "~").replace(/_[A-Za-z0-9-]+$/, "_*") : ""),
                "",
              );
            }
            /* 21.12 night (owner: plans~364 after a day of use): a write cut by closing the app leaves its chunks; the daily check skipped plans/cl and ran once a day — now every start sweeps them (F=3: sweep only) */ if (
              F === 3
            )
              return;
            const i = new Set(o.hist.map(c => "w_" + c.id)),
              l = new Set(o.reps.map(c => "r_" + c.id)),
              Pjd = PjR().d,
              r = e
                .filter(
                  c =>
                    /^[wr]_[A-Za-z0-9_-]+$/.test(c) &&
                    !c.includes("__") &&
                    !(c in he) &&
                    !xe[c] &&
                    !Pjd[c] &&
                    !(c[0] === "w" ? i : l).has(c),
                )
                .slice(0, 200);
            if (r.length) {
              let c = 0,
                p = 0;
              for (let d = 0; d < r.length; d += 40) {
                const u = await nt.get(r.slice(d, d + 40));
                for (const h of r.slice(d, d + 40)) {
                  const m = zt(u[h], null);
                  !m ||
                    m.id !== h.slice(2) ||
                    (h[0] === "w"
                      ? Array.isArray(m.sets) &&
                        m.s > 0 &&
                        !o.hist.some(f => f.id === m.id) &&
                        !(o.act && o.act.id === m.id) &&
                        (o.hist.push(m), c++)
                      : Array.isArray(m.e) && !o.reps.some(f => f.id === m.id) && (o.reps.push(m), p++));
                }
              }
              (c && (o.hist.sort((d, u) => u.s - d.s), Ao()), p && (o.reps.sort((d, u) => u.at - d.at), Gs()), (c || p) && A());
            }
            wi(e.length > 900);
            if (F && CsWF.size) {
              const K = [...CsWF];
              CsWF.clear();
              setTimeout(
                () => {
                  K.includes("plans") && "plans" in Wn && !CqH("plans") && CqW("plans");
                  CqL(1);
                },
                s.length ? 3e3 : 0,
              );
            }
          } catch (e) {
            ErB(e);
          }
      });
    } catch (e) {
      ErB(e);
    }
  }
}
const nt = {
    async get(t) {
      if (!t.length) return {};
      if (se) {
        Vn ||
          (Vn = (async () => {
            let i = zt((await nt.raw(["pk"])).pk, null);
            CqX.pk && (i = await BrMap(CqX.pk));
            if (i && typeof i == "object") {
              for (const l in i) if (Array.isArray(i[l])) for (const r of i[l]) he[r] = l;
            }
          })());
        try {
          await Vn;
        } catch (i) {
          throw ((Vn = null), i);
        }
        const n = t.filter(i => !(i in he)),
          s = n.length ? await nt.raw(n) : {};
        if (n.length !== t.length) {
          const i = [...new Set(t.filter(l => l in he).map(l => he[l]))].filter(l => !De[l]);
          for (let l = 0; l < i.length; l += 10) {
            const r = i.slice(l, l + 10),
              c = await nt.raw(r.map(p => "pk_" + p));
            for (const p of r) {
              const X = CqX["pk_" + p],
                d = X ? BrPw(p, X) : zt(c["pk_" + p], null);
              De[p] = d && typeof d == "object" ? d : {};
            }
          }
          for (const l of t) l in he && (s[l] = (De[he[l]] || {})[l] || "");
        }
        for (const l of t) s[l] = CqO(l, s[l]);
        return s;
      }
      const e = {};
      for (const n of t) {
        let s = null;
        try {
          s = localStorage.getItem("tb_" + n);
        } catch {}
        e[n] = s ?? (Wn[n] || "");
      }
      return e;
    },
    async raw(t) {
      {
        t.forEach(s => delete CqE[s]);
        let e = await Ut(t);
        const n = [],
          Z = {},
          /* a list already known keeps its generation: SyRf compares the cloud with it (24.12) */
          G = (s, l) => ((Z[s] = l), (SyK.test(s) && s in SyTx) || ((Ce[s] = l.n), (Ie[s] = l.g)));
        /* an empty answer for a list this phone knows, while the cloud lists it: asked again (24.12) */
        if (await BrEm(t.filter(s => !e[s]))) {
          await new Promise(s => setTimeout(s, 1500));
          e = await Ut(t);
          if (await BrEm(t.filter(s => !e[s]))) throw new Error("cloud-read");
        }
        for (const s of t) {
          delete CqX[s];
          const i = e[s];
          i && i.length > 2 && BrL.includes(s) && BrKn(s);
          if (typeof i == "string" && i.startsWith(Lt)) {
            const l = es(i);
            G(s, l);
            for (let r = 0; r < l.n; r++) n.push(xn(s, l.g, r));
          } else (G(s, { n: 0, g: "" }), i && BrSeen(s, 0));
        }
        if (n.length) {
          const s = {};
          for (let i = 0; i < n.length; i += 50) Object.assign(s, await Ut(n.slice(i, i + 50)));
          for (const i of t) {
            const l = Z[i].n;
            if (l && typeof e[i] == "string" && e[i].startsWith(Lt)) {
              let r = "",
                h = 0;
              for (let c = 0; c < l; c++) {
                const x = s[xn(i, Z[i].g, c)];
                (x || (h = 1), (r += x || ""));
              }
              if (h) {
                const R = await BrRd(i);
                ((r = R.v), G(i, R), R.bad && (CqX[i] = R));
              }
              CqX[i] || (CpS(i, Z[i].g, r), BrSeen(i, 0));
              e[i] = r;
            }
          }
        }
        for (const s of t) /^pk(_|$)/.test(s) && (PkB[s] = PlH(e[s]));
        return e;
      }
    },
    set(t, e) {
      CkQ(t);
      t === "ex" && se && !o.demo && SyNr(String(e), "ex" in Wn ? String(Wn.ex) : SyTx.ex);
      t === "plans" && se && !o.demo && SyNw(String(e), "plans" in Wn ? String(Wn.plans) : SyTx.plans);
      if (((Wn[t] = e), (e = String(e)), t === "plans" || t === "cl" || t === "labs"))
        try {
          BkS(t, e);
        } catch {}
      if (se) (PjS(t, e), CqS(t, e), CqGo(t));
      else
        try {
          localStorage.setItem("tb_" + t, e);
        } catch {}
    },
    del(t) {
      if ((delete Wn[t], se)) (PjD(t), CqS(t, null), CqGo(t));
      else
        try {
          localStorage.removeItem("tb_" + t);
        } catch {}
    },
  },
  zt = (t, e) => {
    try {
      return t ? JSON.parse(t) : e;
    } catch {
      return e;
    }
  };
function Ca(t, e) {
  if (typeof t != "string" || !t) return null;
  try {
    const c = JSON.parse(t);
    return Array.isArray(c) ? c : null;
  } catch {}
  const n = [];
  let s = 0,
    i = -1,
    l = !1,
    r = !1;
  for (let c = 0; c < t.length; c++) {
    const p = t[c];
    if (l) {
      r ? (r = !1) : p === "\\" ? (r = !0) : p === '"' && (l = !1);
      continue;
    }
    if (p === '"') {
      l = !0;
      continue;
    }
    if (p === "{") (s === 0 && (i = c), s++);
    else if (p === "}" && s > 0 && (s--, s === 0 && i >= 0)) {
      try {
        const d = JSON.parse(t.slice(i, c + 1));
        (!e || e(d)) && n.push(d);
      } catch {}
      i = -1;
    }
  }
  return n;
}
const o = {
    home: (() => {
      try {
        return localStorage.getItem("tb_home") === "coach" ? "coach" : "me";
      } catch {
        return "me";
      }
    })(),
    tpHide: (() => {
      try {
        return localStorage.getItem("tb_tphide") !== "0";
      } catch {
        return !0;
      }
    })(),
    eatT: {},
    calM: (() => {
      try {
        return localStorage.getItem("tb_calm") === "1";
      } catch {
        return !1;
      }
    })(),
    mOff: 0,
    mSel: null,
    hf: "me",
    hlim: 30,
    repHide: (() => {
      try {
        return localStorage.getItem("tb_rephide") === "1";
      } catch {
        return !1;
      }
    })(),
    lastHide: (() => {
      try {
        return localStorage.getItem("tb_lasthide") === "1";
      } catch {
        return !1;
      }
    })(),
    pOpen: new Set(),
    clHide: (() => {
      try {
        return localStorage.getItem("tb_clhide") === "1";
      } catch {
        return !1;
      }
    })(),
    mp: { me: null, list: [] },
    msel: "me",
    mday: 0,
    eat: [],
    foods: [],
    _cp: [],
    ex: [],
    hist: [],
    act: null,
    demo: !1,
    tab: "train",
    openEx: null,
    sel: null,
    weekOff: 0,
    day: null,
    bw: 0,
    met: 5,
    unit: "kg",
    plans: [],
    pe: null,
    seen: [],
    reps: [],
    draft: {},
    restSec: 90,
    rest: { hidden: 0, buzz: 0 },
    confirm: null,
  },
  w = t => document.querySelector(t),
  y = t => String(t).replace(/[&<>"']/g, e => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]);
function at(t) {
  t = Math.round(t * 100) / 100;
  const e = t < 0,
    [n, s] = String(Math.abs(t)).split(".");
  return (e ? "−" : "") + n.replace(/\B(?=(\d{3})+(?!\d))/g, Q === "en" ? "," : " ") + (s ? (Q === "en" ? "." : ",") + s : "");
}
const tn = (t, e) => (e <= 1 ? t : t * (1 + e / 30)),
  Gt = 2.20462262,
  Yn = "set_tracker_bot",
  is = "train",
  Ot = "https://million-api.n82g5g7rzd.workers.dev";
let Yt = null;
const Kt = (() => {
    try {
      return JSON.parse(localStorage.getItem("tb_exu") || "{}");
    } catch {
      return {};
    }
  })(),
  Kx = t => null,
  Xt = t => null,
  IuP = t => null,
  HU = (w, t) => null,
  dn = (t, e) => {
    const n = Yt;
    Yt = Xt(t);
    try {
      return e();
    } finally {
      Yt = n;
    }
  },
  qt = () => !1;
function ko(t) {
  try {
    const e = new Set();
    for (const n of o.plans) {
      if (n.done || !n.who || !(n.sid || n.wsid) || !n.items.some(i => i.x === t)) continue;
      const s = n.sid || "w" + n.wsid;
      e.has(s) || (e.add(s), typeof Qs == "function" && Qs(n, 1));
    }
  } catch {}
}
function Mo(t, e) {
  const n = o.ex && o.ex[t];
  if (n) {
    if (e === "lb") {
      if (Kt[n] === "lb") return;
      Kt[n] = "lb";
    } else {
      if (!Kt[n] || (o.unit || "kg") !== "kg") return;
      delete Kt[n];
    }
    try {
      localStorage.setItem("tb_exu", JSON.stringify(Kt));
    } catch {}
  }
}
