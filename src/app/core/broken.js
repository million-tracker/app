/* 24.12 (owner's check, items 3 and 8): a long value lives in CloudStorage as a header "@@ch:N:gen" + N chunks. When a chunk did not come, the hole was read as a normal (or an empty) value
   and the next save wrote the cut list over the whole one: 60 lab studies → 20, 160 exercises → 1.
   Now: (1) a missing chunk is read again; while the cloud still lists it, the read fails like «no network» and nothing is written; (2) chunks really gone → the phone copy tb_cp_ of the same generation;
   (3) no such copy → whole records of the remaining chunks + an older phone copy, and what was read goes to the quarantine first. Rules: docs/zones/data.md «A chunk is missing». */
const BrT = { ok: 0, lost: 0, t: 0, K: null, ex: 0 },
  BrNo = t => /^(w|r|pk|mpd|mpm|eat|eatt|eatn|fx)_/.test(t) || t === "plans" || t === "quar",
  BrL = ["labs", "cl", "ex", "idx", "ridx", "foods", "meas", "clab", "cmeas"];
const CpPf = () => "tb_cp_" + PjU() + "_";
/* phone copy of a long value that the cloud confirmed: "<day>|<gen>|<value>" */
function CpG(t) {
  try {
    const x = localStorage.getItem(CpPf() + t),
      m = x && /^(\d+)\|([a-z0-9]*)\|/.exec(x);
    return m ? { at: +m[1], g: m[2], v: x.slice(m[0].length) } : null;
  } catch {
    return null;
  }
}
function CpS(t, g, v) {
  if (BrNo(t) || !g || o.demo) return;
  const k = CpPf() + t,
    d = Math.floor(Date.now() / 864e5);
  try {
    const c = CpG(t);
    if (c && c.g === g && c.v === v && d - c.at < 7) return;
    if (v.length > 4e5) return void localStorage.removeItem(k);
    localStorage.setItem(k, d + "|" + g + "|" + v);
  } catch {
    CpD(t);
  }
}
function CpD(t) {
  try {
    localStorage.removeItem(CpPf() + t);
  } catch {}
}
/* all = no room on the phone: unsent changes (tb_q_) matter more than copies; otherwise copies of another account not used for 30 days */
function CpX(all) {
  try {
    const d = Math.floor(Date.now() / 864e5),
      D = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      k && k.startsWith("tb_cp_") && (all || (!k.startsWith(CpPf()) && d - (parseInt(localStorage.getItem(k)) || 0) > 30)) && D.push(k);
    }
    D.forEach(k => localStorage.removeItem(k));
    return D.length;
  } catch {
    return 0;
  }
}
function BrKeys() {
  return new Promise(r => {
    const T = setTimeout(() => r(null), 12e3);
    try {
      se.getKeys((e, u) => (clearTimeout(T), r(e || !Array.isArray(u) ? null : u)));
    } catch {
      (clearTimeout(T), r(null));
    }
  });
}
/* the first read of key t had a hole: → {v, n, g} whole after all, or {bad, S: runs of neighbouring chunks, f: the first run starts the value, …}; throws «cloud-read» while the cloud still has the chunks */
async function BrRd(t) {
  let K = null;
  for (let i = 0; i < 4; i++) {
    i && (await new Promise(r => setTimeout(r, 700 * i)));
    let R = await CqRd([t]);
    if (!R) continue;
    if (!R[t].bad) return R[t];
    K = await BrKeys();
    if (!K || R[t].L.some(k => K.includes(k))) continue;
    const g = R[t].g;
    R = await CqRd([t]);
    if (!R) continue;
    if (!R[t].bad) return R[t];
    if (R[t].g === g) return (BrSeen(t, 0), Object.assign(R[t], { K }));
  }
  /* listed by the cloud but unreadable for more than a day → treated as lost, or the app would never open */
  if (K && BrSeen(t, 1)) {
    const R = await CqRd([t]);
    if (R) return R[t].bad ? Object.assign(R[t], { K }) : R[t];
  }
  throw new Error("cloud-read");
}
function BrSeen(t, on) {
  const k = "tb_cpw_" + PjU() + "_" + t;
  try {
    const a = +localStorage.getItem(k) || 0;
    if (!on) return (localStorage.removeItem(k), !1);
    a || localStorage.setItem(k, String(Date.now()));
    return !!a && Date.now() - a > 864e5;
  } catch {
    return !1;
  }
}
/* a list that this phone knows came back empty: true when the cloud still lists the key (a partial answer) */
async function BrEm(L) {
  const E = L.filter(t => BrL.includes(t) && CpG(t));
  if (!E.length) return !1;
  const K = await BrKeys();
  return !!K && E.some(t => K.includes(t));
}
/* whole records of a run of chunks */
const BrOb = (x, f, ok) => {
    const i = f ? 0 : x.indexOf("},{") + 2;
    return !f && i < 2 ? [] : (Ca("[" + x.slice(i).replace(/^\[/, ""), ok) || []).filter(ok);
  },
  BrRe = (x, re) => {
    const L = [];
    for (const m of x.matchAll(re)) {
      const v = zt(m[1], null);
      v != null && L.push(v);
    }
    return L;
  },
  BrMg = (L, O, k) => {
    const S = new Set(L.map(k));
    return L.concat((Array.isArray(O) ? O : []).filter(x => x && !S.has(k(x))));
  };
function BrSv(t, X, old) {
  const O = zt(old, null),
    all = f => X.S.flatMap((x, i) => f(x, !i && X.f)),
    row = /[[,](\["(?:[^"\\]|\\.)*"(?:,[^[\]"]*)?\])(?=[,\]])/g;
  if (t === "labs")
    return BrMg(
      all((x, f) => BrOb(x, f, r => r && r.d && Array.isArray(r.it))),
      O,
      x => x.id,
    );
  if (t === "cl")
    return BrMg(
      all((x, f) => BrOb(x, f, r => r && typeof r.n == "string")),
      O,
      x => x.id || x.n,
    );
  if (t === "foods" || t === "meas")
    return BrMg(
      all(x => BrRe(x, row)),
      O,
      x => x[0],
    ).sort((x, z) => (t === "meas" ? (x[0] < z[0] ? -1 : 1) : 0));
  if (t === "idx" || t === "ridx") {
    const p = t === "idx" ? "w_" : "r_",
      d = PjR().d;
    const L = all(x => BrRe(x, /[[,]("[\w-]+")(?=[,\]])/g)).concat(Array.isArray(O) ? O : []);
    /* every workout / report the cloud still holds */
    for (const k of [...X.K, ...Object.keys(he)]) k.startsWith(p) && !k.includes("__") && L.push(k.slice(2));
    return [...new Set(L)].filter(i => !d[p + i]);
  }
  if (t === "ex") {
    /* workouts and plans keep the NUMBER of an exercise: only the start of the list is sure, the rest is filled by BrEx */
    const P = [];
    if (X.f) for (let x = X.S[0].slice(1), m; (m = /^("(?:[^"\\]|\\.)*")[,\]]/.exec(x)); x = x.slice(m[0].length)) P.push(zt(m[1], ""));
    BrT.ex = 1;
    return Array.isArray(O) && O.length >= P.length ? O : P;
  }
  return O;
}
/* the value for the app instead of the broken one c; it is written to the cloud a moment later unless something newer was saved */
function BrF(t, c) {
  const X = CqX[t];
  if (!X || !X.S || t === "plans" || o.demo) return c;
  const cp = CpG(t);
  let v = null;
  if (cp && X.g && cp.g === X.g) {
    v = cp.v;
    BrT.ok++;
    DvN(t + ".hole.fix");
  } else {
    let old = cp ? cp.v : null;
    if (!old && (t === "labs" || t === "cl"))
      try {
        old = localStorage.getItem("tb_bk_" + t);
      } catch {}
    t === "quar" || DvQA(t, "hole", c);
    BrT.lost++;
    const L = BrSv(t, X, old);
    v = L == null ? null : JSON.stringify(L);
  }
  clearTimeout(BrT.t);
  BrT.t = setTimeout(BrM, 2500);
  if (v == null) return c;
  const n = CqV[t] || 0;
  setTimeout(() => (CqV[t] || 0) === n && nt.set(t, v), 300);
  return v;
}
function BrM() {
  const L = BrT.lost;
  if (!L && !BrT.ok) return;
  BrT.ok = BrT.lost = 0;
  try {
    tt(
      a(
        L
          ? "Часть данных в облаке Telegram потерялась. Восстановлено всё, что удалось найти."
          : "Часть данных в облаке Telegram потерялась. Всё восстановлено с телефона.",
      ),
    );
  } catch {}
}
/* the exercise list was cut: every number used by a workout or a plan gets a name, or the next new exercise would take a number of old workouts */
function BrEx() {
  if (!BrT.ex) return;
  BrT.ex = 0;
  let m = -1;
  const u = x => Number.isInteger(x) && x < 5e3 && x > m && (m = x);
  for (const w of o.hist) for (const s of w.sets || []) u(s[0]);
  for (const p of o.plans) for (const i of p.items || []) i && u(i.x);
  if (o.act) {
    (o.act.order || []).forEach(u);
    (o.act.plan || []).forEach(i => i && u(i.x));
  }
  if (o.ex.length > m) return;
  while (o.ex.length <= m) o.ex.push(a("Упражнение") + " " + (o.ex.length + 1));
  He();
}
/* packs of old workouts / reports: the map pk and the packs pk_<g> */
function BrPk(X) {
  const R = {};
  for (const x of X.S)
    for (const m of x.matchAll(/"([wr]_[\w-]+)":("(?:[^"\\]|\\.)*")/g)) {
      const v = zt(m[2], null);
      PjOk(m[1], zt(v, null)) && (R[m[1]] = v);
    }
  return R;
}
async function BrMap(X) {
  const cp = CpG("pk"),
    x = cp && cp.g === X.g ? zt(cp.v, null) : null;
  if (x) return x;
  const M = {},
    G = X.K.map(k => /^pk_([a-z0-9]+)$/.exec(k)).filter(Boolean);
  for (const m of G) {
    const R = await CqRd([m[0]]);
    if (!R) throw new Error("cloud-read");
    const v = R[m[0]],
      d = v.bad ? BrPk(v) : zt(v.v, null);
    d && (M[m[1]] = Object.keys(d));
  }
  return M;
}
