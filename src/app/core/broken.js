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
/* the first read of key t had a hole: → {v, n, g} whole after all, or {bad, S: runs of neighbouring chunks, f: the first run starts the value, …}; throws «cloud-read» while the cloud still has the chunks.
   The list of keys is believed only when it holds t itself (an empty list is not a proof); an empty value is believed only when a real list does not hold t */
async function BrRd(t) {
  let K = null,
    last = null;
  for (let i = 0; i < 4; i++) {
    i && (await new Promise(r => setTimeout(r, 700 * i)));
    let R = await CqRd([t]);
    if (!R) continue;
    if (R[t].v && !R[t].bad) return (BrSeen(t, 0), R[t]);
    K = await BrKeys();
    if (!R[t].bad) {
      if (K && K.length && !K.includes(t)) return (BrSeen(t, 0), R[t]);
      continue;
    }
    last = R[t];
    if (!K || !K.includes(t) || last.L.some(k => K.includes(k))) continue;
    const g = last.g;
    R = await CqRd([t]);
    if (R && R[t].bad && R[t].g === g) return (BrSeen(t, 0), Object.assign(R[t], { K }));
  }
  /* unreadable for more than a day → treated as lost, or the app would never open */
  if (last && BrSeen(t, 1) && (t !== "pk" || (K && K.length))) return Object.assign(last, { K: K || [] });
  throw new Error("cloud-read");
}
/* mark «a chunk does not come»: since when; any whole read clears it */
function BrSeen(t, on) {
  const k = "tb_cpw_" + PjU() + "_" + t;
  try {
    const a = +localStorage.getItem(k) || 0;
    if (!on) return (a && localStorage.removeItem(k), !1);
    a || localStorage.setItem(k, String(Date.now()));
    return !!a && Date.now() - a > 864e5;
  } catch {
    return !1;
  }
}
/* localStorage for data that must not be lost: when there is no room the copies tb_cp_ give way */
function LsW(k, v) {
  try {
    localStorage.setItem(k, v);
  } catch (e) {
    if (!CpX(1)) throw e;
    localStorage.setItem(k, v);
  }
}
/* the backups tb_bk_<key> have an owner (Telegram id) since 24.12: tb_bk_own {key: id}. BkG: the value only for its owner; u = 1: also a copy without an owner (made before 24.12), the caller checks that it is his */
function BkOw() {
  const x = zt(localStorage.getItem("tb_bk_own"), null);
  return DvO(x) ? x : {};
}
function BkS(k, v) {
  const u = PjU(),
    O = BkOw();
  /* another owner's mark goes away before the value changes hands */
  if (O[k] !== u) {
    /* a backup whose owner is unknown is kept aside, not dropped */
    const was = localStorage.getItem("tb_bk_" + k),
      old = k in O ? "" : was || "";
    localStorage.removeItem("tb_bk_" + k);
    try {
      old.length > 2 && old !== v && !localStorage.getItem("acc_0_tb_bk_" + k) && LsW("acc_0_tb_bk_" + k, old);
      ((O[k] = u), LsW("tb_bk_own", JSON.stringify(O)));
    } catch (e) {
      was != null && localStorage.setItem("tb_bk_" + k, was);
      throw e;
    }
  }
  LsW("tb_bk_" + k, v);
}
function BkG(k, u) {
  try {
    const O = BkOw();
    return (k in O ? O[k] === PjU() : u) ? localStorage.getItem("tb_bk_" + k) : null;
  } catch {
    return null;
  }
}
/* the backup of key k as a list: his own, or without an owner when it shares a record with S (ids known to be his) */
function BkR(k, S, ok) {
  const L = Ca(BkG(k), ok);
  if (L) return L;
  const U = Ca(BkG(k, 1), ok);
  return U && U.some(x => x && x.id && S.has(x.id)) ? U : null;
}
/* the lists this phone has seen with something in them (tb_known): a short list has no copy tb_cp_, its empty answer is checked too */
function BrKn(t) {
  try {
    const L = zt(localStorage.getItem("tb_known"), null),
      R = Array.isArray(L) ? L : [];
    t && !R.includes(t) && localStorage.setItem("tb_known", JSON.stringify([...R, t]));
    return R;
  } catch {
    return [];
  }
}
/* a list that this phone knows or a pack on the map came back empty: true when the cloud still lists the key (a partial answer), for a pack and a known list also when the list of keys did not come.
   A key with an unsent change is not checked here (getKeys may take 12 s, the start would wait): CqE = nothing is proven, CqO shows the phone's value, CqL checks before it writes */
async function BrEm(L) {
  L.forEach(t => (t === "plans" ? CqH(t) : CqG(t)) && (CqE[t] = 1));
  const N = BrKn(),
    P = t => !CqE[t] && (t === "plans" ? (BkG(t) || "").length > 2 : N.includes(t)),
    E = L.filter(t => ((BrL.includes(t) || t === "pk") && CpG(t)) || /^pk_/.test(t) || P(t));
  if (!E.length) return !1;
  const K = await BrKeys();
  if (!(K && K.length) && E.some(t => /^pk_/.test(t) || (!K && P(t)))) return !0;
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
/* the raw text goes to the quarantine; false = it is there already (the same hole on the next start: no second message) */
function BrQ(t, c) {
  if (t === "quar") return !0;
  const n = DvQn();
  DvQA(t, "hole", c);
  return DvQn() !== n;
}
/* the value for the app instead of the broken one c; it is written to the cloud a moment later unless something newer was saved */
function BrF(t, c) {
  const X = CqX[t];
  /* one workout / report is judged where it is read (hist.json / reps.json in mp) */
  if (!X || !X.S || t === "plans" || /^[wr]_/.test(t) || o.demo) return c;
  const cp = CpG(t);
  let v = null;
  if (cp && X.g && cp.g === X.g) {
    v = cp.v;
    BrT.ok++;
    DvN(t + ".hole.fix");
  } else {
    let old = cp ? cp.v : null;
    if (!old && (t === "labs" || t === "cl")) {
      old = BkG(t);
      if (!old) {
        /* a backup without an owner is taken only when it shares a record with what is left in the cloud */
        const f = x => x && (x.id || x.n),
          S = new Set(BrSv(t, X, null).map(f).filter(Boolean)),
          U = zt(BkG(t, 1), null);
        Array.isArray(U) && U.some(x => S.has(f(x))) && (old = JSON.stringify(U));
      }
    }
    BrQ(t, c) && BrT.lost++;
    const L = BrSv(t, X, old);
    v = L == null ? null : JSON.stringify(L);
  }
  clearTimeout(BrT.t);
  BrT.t = setTimeout(BrM, 2500);
  if (v == null) return c;
  /* the list of exercises without its copy is written by BrEx, when every number has a name: a start that stops halfway must find the hole again */
  if (t === "ex" && !(cp && X.g && cp.g === X.g)) return v;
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
  while (o.ex.length <= m) o.ex.push(a("Упражнение") + " " + (o.ex.length + 1));
  He();
}
/* a cut pack: its text goes to the quarantine, its whole records stay and the pack is written again */
function BrPw(p, X) {
  const d = BrPk(X);
  BrQ("pk_" + p, X.v) && (BrT.lost++, clearTimeout(BrT.t), (BrT.t = setTimeout(BrM, 2500)));
  setTimeout(() => De[p] && !xe["pk_" + p] && qe(p), 1500);
  return d;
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
