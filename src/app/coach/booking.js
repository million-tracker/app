/* ===== Client booking, memberships, lessons (24.12; api docs/booking-design.md; rules: docs/zones/coach-client.md «Booking») =====
   Server /api/bk/* (Worker + D1) decides everything: free times, charges, balance. The app shows it and asks. Coach part = «Для тренера» (ZapS().co), client part = «Для себе» (ZapS().me); they never mix.
   tb_zaps = the last answer of /api/bk/state (only to draw at once, without a network it may be old);
   tb_zapq = operations with money and lessons not taken by the server yet: [{q, op: pay | use | adj | drop, cl, …, at}]. Written BEFORE the screen changes, sent in order, removed only after an answer.
   q is made once per operation (a workout: "w" + its id), the server applies the same q once — a lost answer or a restart never charges twice.
   Two memberships live side by side: the unlimited one till a day (uu) and lessons with their own end (lim + balance). Z = {u, t, n, e} is that pair everywhere here (ZapZ from a row of the server, pay.z on the coach's phone);
   a day <= u costs nothing, any other day one lesson. pay.tot / left / until are only what counts today (ZapVz), for the screens that know one membership.
   cl[].bk = {i: id on the server, k: key of the link, t: 1 = the client is connected, o: [orders already in the payment history]}. A client with bk is «linked»: pay.left / tot / until come from the server
   (ZapAp = its row + what still waits in the queue), pay.bk = 1. A client without bk works exactly as before.
   pay.hist[][5] (linked clients only) = {s: lessons of this payment (0 = unlimited), q | o, m: when it was made, k, what was before: u (unlimited) | t, e (lessons)} — for «delete payment» (adj): each payment returns only its own part.
   A payment made on the phone before the link had replaced the whole membership: b: 1, u, t, e and l = lessons it had wiped out.
   404 = old server, 503 off = no D1 → nothing is shown. */
const ZapCk = "tb_zaps",
  ZapQk = "tb_zapq",
  ZapKd = 35 * 86400,
  /* the server keeps bookings this long; the coach sees all of them until he clears the list */
  ZapKy = 400 * 86400,
  ZapEv = "9999-12-31",
  ZapId = x => typeof x == "string" && /^[A-Za-z0-9]{12}$/.test(x),
  ZapV0 = k =>
    DvO(k) &&
    ZapId(k.i) &&
    typeof k.k == "string" &&
    /^[A-Za-z0-9]{4,24}$/.test(k.k) &&
    (k.t === 0 || k.t === 1) &&
    (k.o == null || (Array.isArray(k.o) && k.o.every(ZapId)));
let ZapMem = null,
  ZapOff = 0,
  ZapBsy = null,
  ZapAg = 0,
  ZapT1 = 0,
  ZapNd = {},
  ZapNu = {};

/* ---------- time of the coach's time zone ---------- */
const ZapDf = {};
function ZapPt(tz, s) {
  const mk = x =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: x,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  let f = ZapDf[tz];
  if (!f) {
    try {
      f = mk(tz);
    } catch {
      /* an old phone knows only the old name; an unknown zone → the phone's own */
      try {
        f = mk(tz === "Europe/Kyiv" ? "Europe/Kiev" : undefined);
      } catch {
        f = mk(undefined);
      }
    }
    ZapDf[tz] = f;
  }
  const p = {};
  for (const x of f.formatToParts(new Date(s * 1e3))) p[x.type] = x.value;
  return { d: p.year + "-" + p.month + "-" + p.day, h: p.hour + ":" + p.minute };
}
const ZapPz = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Kyiv";
    } catch {
      return "Europe/Kyiv";
    }
  },
  ZapNw = () => Math.floor(Date.now() / 1e3),
  ZapTd = tz => ZapPt(tz, ZapNw()).d,
  ZapWh = (tz, s) => {
    const p = ZapPt(tz, s);
    return E(p.d) + ", " + p.h;
  },
  ZapCt = tz =>
    String(tz || "")
      .split("/")
      .pop()
      .replace(/_/g, " ")
      .replace("Kiev", "Kyiv"),
  /* the phone shows another clock than the coach's: his time stays the main one, mine is added */
  ZapMn = (tz, s) => {
    const m = ZapPt(ZapPz(), s),
      c = ZapPt(tz, s);
    return m.d === c.d && m.h === c.h ? "" : (m.d === c.d ? "" : E(m.d) + ", ") + m.h;
  },
  ZapWm = (tz, s) => {
    const m = ZapMn(tz, s);
    return ZapWh(tz, s) + (m ? " · " + a("у вас") + " " + m : "");
  };
/* local date + "HH:MM" of the zone → seconds; null = the clock skips this time */
function ZapUt(tz, d, h) {
  const w = Date.parse(d + "T" + h + ":00Z") / 1e3;
  if (!isFinite(w)) return null;
  const sh = s => {
      const p = ZapPt(tz, s);
      return Date.parse(p.d + "T" + p.h + ":00Z") / 1e3 - Math.floor(s / 60) * 60;
    },
    u = w - sh(w - sh(w));
  return u + sh(u) === w ? u : null;
}

/* ---------- words ---------- */
const ZapF = (t, v) => a(t).replace(/\{(\w)\}/g, (m, k) => (v[k] == null ? "" : v[k])),
  ZapN = n =>
    n +
    " " +
    (Q === "en"
      ? Math.abs(n) === 1
        ? "session"
        : "sessions"
      : Q === "uk"
        ? hr(n, "заняття", "заняття", "занять")
        : hr(n, "занятие", "занятия", "занятий")),
  ZapPr = p => (p ? at(p) + " " + a("грн") : a("цена у тренера")),
  ZapPx = p => (p.s ? ZapN(p.s) : a("Без лимита занятий")) + (p.days ? " · " + p.days + " " + a("дн.") : ""),
  ZapEr = r =>
    a(
      {
        taken: "Это время уже занято. Выберите другое.",
        balance: "Свободных занятий нет. Купите абонемент.",
        until: "Эта дата позже срока абонемента.",
        closed: "Тренер сейчас не принимает записи.",
        past: "Это время уже прошло.",
        slot: "Это время уже закрыто. Выберите другое.",
        many: "Слишком много записей впереди.",
        early: "Отметить можно после начала тренировки.",
        state: "Запись уже изменилась. Проверьте ещё раз.",
        ended: "Запись к тренеру закрыта.",
        coach: "Запись клиентов доступна в тарифе «Коуч».",
        pack: "Тренер изменил абонементы. Выберите ещё раз.",
        off: "Запись временно недоступна.",
        net: "Не удалось. Проверьте связь.",
        unk: "Не удалось подтвердить изменение. Проверьте позже.",
        unkb: "Не удалось подтвердить запись. Проверьте расписание позже.",
      }[r && r.error] ||
        (r && r.s && r.s !== 429 && r.s < 500 ? "Не получилось. Обновите экран и попробуйте ещё раз." : "Не удалось. Проверьте связь."),
    );

/* ---------- server ---------- */
const ZapHt = () => !!(ht && Ot && B && B.initData && !(ZapOff > Date.now())),
  /* the server has answered at least once: before that nothing about booking is shown */
  ZapOn = () => ZapHt() && ZapS().now > 0;
async function ZapQ(op, body) {
  if (!ht || !Ot) return { s: 0, error: "net" };
  if (ZapOff > Date.now()) return { s: 503, error: "off" };
  try {
    const [st, d] = await Promise.race([
      fetch(Ot.replace(/\/$/, "") + "/api/bk/" + op, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.assign({ initData: B.initData }, body || {})),
      }).then(async n => [n.status, await n.json().catch(() => null)]),
      new Promise((s, j) => setTimeout(() => j(new Error("timeout")), 12e3)),
    ]);
    if (st === 404 || (st === 503 && d && d.error === "off")) {
      ZapOff = st === 404 ? 1 / 0 : Date.now() + 6e5;
      return { s: st, error: "off" };
    }
    return Object.assign({}, d, { s: st, ok: st < 300 && d && !d.error ? 1 : 0 }, d ? {} : { error: "net" });
  } catch {
    return { s: 0, error: "net" };
  }
}
/* An action of a button. No answer does not mean «not done»: the server may have saved it before the connection was lost, or be saving it now (27.12).
   So the state is asked for several times and `find` looks there for the result, as fields of the answer; found = the usual success.
   Not found = «could not confirm», never «it did not work». sy = the state has been asked for already */
async function ZapAsk(op, body, find) {
  const r = await ZapQ(op, body);
  if (r.ok || r.error === "off" || (r.s && r.s < 500 && r.error !== "net")) return r;
  const end = Date.now() + 15e3;
  for (const ms of [1e3, 2e3, 4e3]) {
    await new Promise(s => setTimeout(s, ms));
    /* only a fresh state counts: the copy on the phone may have a booking that the coach has cancelled since */
    const x = (await ZapSy()) && find(ZapS());
    if (x) return Object.assign({ s: 200, ok: 1, sy: 1 }, x);
    if (Date.now() > end) break;
  }
  return Object.assign(r, { sy: 1, error: /^book/.test(op) ? "unkb" : "unk" });
}
const ZapBi = (S, id) => ((S.co && S.co.bk) || []).find(x => x.id === id);
/* only rows of the right shape get in: from the server and from the phone copy */
function ZapNm(x) {
  const n = v => Number.isFinite(v),
    L = (v, f) => (Array.isArray(v) ? v.filter(y => DvO(y) && f(y)) : []),
    bk = v => L(v, y => ZapId(y.id) && n(y.t0) && n(y.t1) && /^\d{4}-\d{2}-\d{2}$/.test(String(y.d)) && typeof y.st == "string"),
    od = v => L(v, y => ZapId(y.id) && DvO(y.pack) && typeof y.st == "string" && n(y.at)),
    pk = v => L(v, y => typeof y.id == "string" && typeof y.n == "string"),
    dy = v => v == null || /^\d{4}-\d{2}-\d{2}$/.test(String(v)),
    row = y =>
      n(y.bal) &&
      n(y.pend) &&
      (y.tot === null || n(y.tot)) &&
      dy(y.until) &&
      dy(y.uu) &&
      DvO(y.lim) &&
      (y.lim.tot === null || n(y.lim.tot)) &&
      dy(y.lim.until),
    out = { co: null, me: [] };
  if (DvO(x) && DvO(x.co) && DvO(x.co.set) && DvO(x.co.set.wd))
    out.co = {
      act: x.co.act ? 1 : 0,
      /* «Очистить список»: past bookings before this day are not shown to the coach */
      clr: x.co.clr && dy(x.co.clr) ? x.co.clr : "",
      set: Object.assign({}, x.co.set, { packs: pk(x.co.set.packs), off: Array.isArray(x.co.set.off) ? x.co.set.off : [] }),
      cl: L(x.co.cl, y => ZapId(y.id) && typeof y.ck == "string" && row(y)),
      bk: bk(x.co.bk),
      ord: od(x.co.ord),
      /* rows of the ledger that belong to bookings: what each of them really cost (r = booking) */
      led: L(x.co.led, y => n(y.n || y.id) && n(y.d) && n(y.at) && ["bk", "ref", "use"].includes(y.k) && ZapId(y.ref || y.r)).map(y => ({
        id: y.n || y.id,
        k: y.k,
        r: y.ref || y.r,
        d: y.d,
        at: y.at,
      })),
    };
  if (DvO(x))
    out.me = L(x.me, y => ZapId(y.cl) && row(y)).map(y => Object.assign({}, y, { packs: pk(y.packs), bk: bk(y.bk), ord: od(y.ord) }));
  return out;
}
function ZapS() {
  if (ZapMem) return ZapMem;
  let x = null;
  try {
    x = JSON.parse(localStorage.getItem(ZapCk) || "null");
  } catch {}
  ZapMem = Object.assign(ZapNm(x), { now: DvO(x) && x.now > 0 ? Math.floor(x.now) : 0 });
  /* a copy of a version before 26.12 has no bookings older than 35 days: the whole list is asked for once */
  ZapMem.co && x.co.clr === undefined && (ZapMem.fu = 1);
  /* a copy that lost a part is asked for again as a whole */
  DvO(x) && x.co && !ZapMem.co && (ZapMem.now = 0);
  return ZapMem;
}
function ZapSv() {
  try {
    localStorage.setItem(ZapCk, JSON.stringify(ZapMem));
  } catch {}
}
function ZapSy() {
  if (ZapBsy) {
    ZapAg = 1;
    return ZapBsy;
  }
  return (ZapBsy = (async () => {
    let r = !1;
    try {
      do {
        ZapAg = 0;
        r = await ZapSy0();
      } while (ZapAg);
    } catch (e) {
      ErB(e);
    }
    ZapBsy = null;
    return r;
  })());
}
async function ZapSy0() {
  ZapT1 = Date.now();
  if (!ZapHt()) return !1;
  const S = ZapS(),
    j0 = ZapJ(S),
    mg = (A0, B0, f) => {
      const M = new Map((A0 || []).map(x => [x.id, x]));
      (B0 || []).forEach(x => M.set(x.id, x));
      return [...M.values()].filter(f);
    },
    old = ZapNw() - ZapKd,
    fb = x => x.st === "b" || x.t0 > old,
    fo = x => x.st === "w" || x.at > old;
  await ZapFl();
  let since = S.fu ? 0 : S.now,
    all = !since;
  for (let i = 0; i < 12; i++) {
    const r = await ZapQ("state", since ? { since } : {});
    if (!r.ok) {
      r.error === "off" && ZapUi();
      return !1;
    }
    const N = ZapNm({ co: r.coach, me: r.me });
    /* a coach who was not here before: his older bookings are not «changed since», the whole list is asked for */
    if (!all && N.me.some(m => !S.me.some(x => x.cl === m.cl))) {
      ((all = !0), (since = 0));
      continue;
    }
    if (N.co && S.co) {
      const yr = ZapNw() - ZapKy,
        ps = x => x.t0 > yr && x.d >= N.co.clr && !["c", "x"].includes(x.st);
      N.co.bk = mg(S.co.bk, N.co.bk, x => fb(x) || ps(x));
      N.co.ord = mg(S.co.ord, N.co.ord, fo);
      /* what a shown booking has cost («списано») stays with it; its booking may be on a later page */
      const ids = new Set(N.co.bk.map(x => x.id));
      N.co.led = mg(S.co.led, N.co.led, x => r.more || x.at > old || ids.has(x.r));
    }
    N.me.forEach(m => {
      const x = S.me.find(y => y.cl === m.cl);
      x && ((m.bk = mg(x.bk, m.bk, fb)), (m.ord = mg(x.ord, m.ord, fo)));
    });
    ((S.co = N.co), (S.me = N.me), (S.now = since = +r.now || ZapNw()));
    if (!r.more) break;
  }
  delete S.fu;
  ZapSv();
  const c = ZapAp();
  (c || ZapJ(S) !== j0) && ZapUi();
  await ZapRn();
  return !0;
}
const ZapJ = S => JSON.stringify([S.co, S.me, S.now > 0]);
/* renamed in the app → the bot uses the new name too */
async function ZapRn() {
  const S = ZapS();
  if (!S.co || !S.co.act) return;
  for (const c of o.cl || []) {
    const k = ZapL(c),
      R = k && S.co.cl.find(x => x.id === k.i),
      n = c && ZapNn(c.n);
    if (!R || !n || R.nm === n || ZapNd[R.id] === n) continue;
    ZapNd[R.id] = n;
    (await ZapQ("invite", { ci: R.ci, nm: n })).ok && (R.nm = n);
  }
}
const ZapNn = n =>
  String(n || "")
    .replace(/[\u0000-\u001f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);

/* ---------- queue of payments and lessons ---------- */
const ZapQi = () => "z" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function ZapQg() {
  const s = localStorage.getItem(ZapQk);
  if (!s) return [];
  let L = null;
  try {
    L = JSON.parse(s);
  } catch {}
  if (!Array.isArray(L)) {
    /* never dropped silently: it may hold a payment */
    (DvQA("zapq", "json", s), localStorage.removeItem(ZapQk));
    return [];
  }
  const ok = x =>
      DvO(x) &&
      /^[A-Za-z0-9_-]{4,32}$/.test(String(x.q || "")) &&
      ["pay", "use", "adj", "drop"].includes(x.op) &&
      ZapId(x.cl) &&
      (x.op !== "pay" || (Number.isInteger(x.s) && x.s >= 0)) &&
      (x.op !== "use" || /^\d{4}-\d{2}-\d{2}$/.test(String(x.d))) &&
      (x.op !== "adj" || Number.isInteger(x.dl) || x.uu !== undefined),
    G1 = L.filter(ok);
  G1.length < L.length && (L.forEach(x => ok(x) || DvQA("zapq", "rec", x)), ZapQs(G1));
  return G1;
}
const ZapQs = L => (L.length ? LsW(ZapQk, JSON.stringify(L)) : localStorage.removeItem(ZapQk));
/* false = the phone has no room: the operation is NOT done and the person is told */
function ZapAd(x) {
  try {
    const L = ZapQg();
    L.some(y => y.q === x.q) || ZapQs(L.concat(Object.assign({ at: Date.now() }, x)));
    return !0;
  } catch (e) {
    ErB(e);
    return !1;
  }
}
async function ZapFl() {
  for (let i = 0; i < 300; i++) {
    /* read again before every step: a payment may be added while an answer is on its way */
    const x = ZapQg()[0];
    if (!x) return !0;
    let b = { cl: x.cl, q: x.q };
    if (x.op === "pay") b = Object.assign(b, { s: x.s, until: x.until || null, pk: x.pk });
    else if (x.op === "use") b.d = x.d;
    else if (x.op === "adj") {
      /* dl = a change, not a new balance: two phones add up */
      for (const k of ["dl", "tot", "until", "uu"]) x[k] !== undefined && (b[k] = x[k]);
    }
    const r = await ZapQ(x.op, b);
    if (!r.ok) {
      /* the coach's plan is over (403 coach), no network, too many requests → waits; a refusal that will not change → out of the queue */
      if (!(r.s === 400 || (r.s === 403 && r.error !== "coach"))) return !1;
      x.op === "drop" || r.error === "ended" || r.error === "no client" || ErR("booking " + x.op + " refused " + r.error, "zapq");
    }
    ZapQs(ZapQg().filter(y => y.q !== x.q));
    r.ok && x.op === "use" && ZapUa(x.q, r);
  }
  return !1;
}

/* ---------- coach: the balance of a linked client ---------- */
const ZapL = c => (c && ZapV0(c.bk) ? c.bk : null),
  ZapLn = t => ZapL(Fe(t)),
  ZapPks = t => {
    const S = ZapS();
    return ZapLn(t) && S.co && S.co.set.packs.length ? S.co.set.packs : null;
  };
/* ---------- the pair of memberships ---------- */
const ZapZ = R => ({ u: R.uu || "", t: R.lim.tot, n: R.bal, e: R.lim.until || "" }),
  /* the same from the numbers of the phone: a client linked a moment ago has only one membership there */
  ZapZp = (P, pks) => {
    if (!P) return { u: "", t: null, n: 0, e: "" };
    if (DvO(P.z) && Number.isFinite(P.z.n)) return Object.assign({}, P.z);
    const s = P.tot != null || !pks ? P.tot : ZapEs(P, pks);
    return s === 0 ? { u: P.until || ZapEv, t: null, n: 0, e: "" } : { u: "", t: s, n: P.left || 0, e: P.until || "" };
  },
  /* the unlimited one is what counts on the day d: it lasts, or it ended last and there are no lessons */
  ZapIn = (Z, d) => !!Z.u && (Z.u >= d || (!Z.n && (Z.t === null || (!!Z.e && Z.e < Z.u)))),
  /* may the client take the day d; p = lessons taken by the bookings ahead */
  ZapMay = (Z, p, d) => Z.u >= d || (Z.n - p >= 1 && (!Z.e || Z.e >= d)),
  /* the last day the client may take: the later end of the two; "" = none */
  ZapLd1 = (Z, p) => (Z.n - p >= 1 && (Z.e || ZapEv) > Z.u ? Z.e || ZapEv : Z.u),
  ZapTu = Z => (Z.u === ZapEv ? a("Без лимита занятий") : ZapF("Без лимита до {d}", { d: R(z(Z.u)) })),
  /* lessons next to the unlimited membership: «далее 8 занятий до 5 мар» */
  ZapTn = Z =>
    Z.n < 0
      ? a("Долг: ") + ZapN(-Z.n)
      : Z.n
        ? ZapF(Z.u < ZapEv && (!Z.e || Z.e > Z.u) ? "далее {n}" : "ещё {n}", { n: ZapN(Z.n) }) + (Z.e ? " " + a("до ") + R(z(Z.e)) : "")
        : "",
  /* what counts today goes to the fields every other screen reads */
  ZapVz = (P, Z) => {
    const i = ZapIn(Z, ZapTd((ZapS().co || { set: {} }).set.tz));
    P.z = Z;
    P.tot = i ? 0 : Z.t === null && Z.n > 0 ? Z.n : Z.t;
    P.left = i ? 0 : Z.n;
    P.until = i ? (Z.u === ZapEv ? "" : Z.u) : Z.e;
    return P;
  };
/* both at once → the texts for the coach: {t: short, for a badge; l: a line under it}; null = one membership, the usual texts */
function ZapP2(P) {
  const Z = P && P.z;
  if (!DvO(Z) || P.tot !== 0 || !Z.n) return null;
  return {
    t: ZapTu(Z),
    l: ZapTn(Z),
    n: Z.n,
    on: Z.n > 0 && (!Z.e || Z.e > Z.u),
    s: ZapTu(Z) + (Z.n > 0 ? " + " + ZapN(Z.n) : " · " + ZapTn(Z)),
  };
}
/* what an operation that waits in the queue does to the pair; T = bookings already taken by an earlier workout of the queue */
function ZapEf(Z, x, T) {
  if (x.op === "pay") {
    if (x.s) ((Z.n += x.s), (Z.t = Math.max(x.s, Z.n)), (Z.e = x.until || ""));
    else Z.u = x.until || ZapEv;
  } else if (x.op === "use") ZapUk(x, T).w === "new" && Z.n--;
  else if (x.op === "adj") {
    Z.n += x.dl || 0;
    x.tot !== undefined && (Z.t = x.tot);
    x.until !== undefined && (Z.e = x.until || "");
    x.uu !== undefined && (Z.u = x.uu || "");
  }
  return Z;
}
/* did the booking cost a lesson: the sum of its rows in the ledger. Its status does not say it: covered by the unlimited membership, or charged before that one was bought */
const ZapCh = (S, id) => !!S.co && S.co.led.reduce((s, l) => s + (l.r === id ? l.d : 0), 0) < 0;
/* what the server will do with a workout (the same choice of the booking as there): w = new: one lesson | was: this day is charged already | f: the coach said «do not charge» | inf: unlimited */
function ZapUk(x, T) {
  const S = ZapS(),
    n = ZapNw() + 3600,
    c = S.co && S.co.cl.find(r => r.id === x.cl),
    rk = ["b", "d", "n", "l", "f"],
    b =
      S.co &&
      S.co.bk
        .filter(
          b =>
            b.cl === x.cl && b.d === x.d && rk.includes(b.st) && !(T && T.has(b.id)) && !S.co.led.some(l => l.k === "use" && l.r === b.id),
        )
        .sort((v, y) => (v.t0 > n) - (y.t0 > n) || rk.indexOf(v.st) - rk.indexOf(y.st) || v.t0 - y.t0)[0];
  b && T && T.add(b.id);
  return {
    b,
    w: b && b.st === "f" ? "f" : b && b.st !== "b" && ZapCh(S, b.id) ? "was" : c && c.uu >= x.d ? "inf" : b && b.st !== "b" ? "was" : "new",
  };
}
const ZapEs = (P, pks) => (P && P.tot != null ? P.tot : Ki(P, (P && pks.find(x => x.id === P.pk)) || null));
/* «Объединить клиентов»: s stays, n goes. Both linked → the one who has opened the link stays */
function ZapMg(s, n) {
  if (!ZapL(n)) return;
  const x = ZapL(s);
  if (x) {
    const out = n.bk.t && !x.t ? x : n.bk;
    if (!ZapAd({ q: ZapQi(), op: "drop", cl: out.i })) return;
    if (out === n.bk) return void ZapSy();
  }
  ((s.bk = n.bk), (s.pay && s.pay.hist && s.pay.hist.length && !x) || (s.pay = n.pay));
  ZapSy();
}
/* server rows → cl[] (link, balance, confirmed orders); returns whether anything changed */
function ZapAp() {
  const S = ZapS();
  if (!S.co) return !1;
  const W0 = ZapQg(),
    T = new Set();
  let ch = 0;
  const L = (o.cl || []).filter(c => c && c.id),
    F = c =>
      S.co.cl.find(r => ZapL(c) && r.id === c.bk.i) || S.co.cl.find(r => r.ci === c.id || (Array.isArray(c.cx) && c.cx.includes(r.ci)));
  for (const c of L.sort((x, v) => !!ZapL(v) - !!ZapL(x))) {
    const R = F(c);
    if (!R || T.has(R.id) || W0.some(x => x.op === "drop" && x.cl === R.id)) {
      /* opened a moment ago: this answer may have been made before it */
      ZapL(c) && !(ZapNu[c.bk.i] > Date.now() - 6e4) && (ZapUl(c), (ch = 1));
      continue;
    }
    T.add(R.id);
    const j = JSON.stringify([c.bk, c.pay]);
    c.bk = { i: R.id, k: R.ck, t: R.to ? 1 : 0, o: (ZapL(c) && c.bk.o) || [] };
    c.pay = ZapPy(c, R, S, W0);
    c.pay || delete c.pay;
    JSON.stringify([c.bk, c.pay]) !== j && (ch = 1);
  }
  ch && an();
  return !!ch;
}
function ZapPy(c, R, S, W0) {
  const P = DvO(c.pay) ? c.pay : null,
    pks = S.co.set.packs.concat(fa());
  let H0 = P && Array.isArray(P.hist) ? P.hist.slice() : [],
    from = (P && P.from) || "",
    days = P && P.days,
    pn = (P && P.pn) || "";
  /* linked just now: the last payment made on the phone keeps the way back it had (prev); there it had replaced everything */
  if (P && !P.bk && H0[0] && !H0[0][5] && P.prev !== undefined) {
    const v = P.prev || null,
      V = ZapZp(v, pks);
    H0[0] = H0[0].slice(0, 5).concat({
      s: ZapEs(P, pks),
      m: Math.min(H0[0][0], Date.now() - 1),
      k: (v && v.pk) || "",
      b: 1,
      u: V.u,
      t: V.t,
      e: V.e,
      l: Math.max(0, V.n),
    });
  }
  const O = S.co.ord
      .filter(x => x.cl === R.id && x.st === "p" && !c.bk.o.includes(x.id) && !H0.some(h => DvO(h[5]) && h[5].o === x.id))
      .sort((x, v) => x.at - v.at),
    Z = ZapZ(R),
    V = ZapZp(P, pks);
  let k0 = (P && P.pk) || "";
  O.forEach((x, i) => {
    /* the rule of the server: unlimited adds its days after the unlimited in force; lessons get days counted from its end too, never less than they had */
    const p = x.pack,
      s = +p.s || 0,
      d = z(ZapPt(S.co.set.tz, x.at).d),
      e = p.days && V.u !== ZapEv ? q(dt(V.u && z(V.u) > d ? z(V.u) : d, +p.days)) : "",
      ls = !O.slice(i + 1).some(y => !+y.pack.s === !s),
      u = Object.assign({ s, o: x.id, m: x.at * 1e3, k: k0 }, s ? { t: V.t, e: V.e } : { u: V.u });
    if (s) {
      V.e = ls ? Z.e : !e || (V.n > 0 && V.t !== null && !V.e) ? "" : e > V.e ? e : V.e;
      ((V.n += s), (V.t = Math.max(s, V.n)));
    } else V.u = ls ? Z.u : e || ZapEv;
    H0.push([x.at * 1e3, +p.price || 0, String(p.n || ""), "Перевод", s ? V.e : V.u === ZapEv ? "" : V.u, u]);
    ((k0 = p.id || ""), (from = q(new Date(x.at * 1e3))), (days = +p.days || 0), (pn = String(p.n || "")));
  });
  O.length && (H0 = H0.sort((x, v) => v[0] - x[0]).slice(0, 40));
  c.bk.o = [...new Set([...c.bk.o, ...O.map(x => x.id)])].slice(-60);
  const T = new Set();
  let pk = R.pk || "";
  W0.forEach(x => x.cl === R.id && (ZapEf(Z, x, T), x.op === "pay" && (pk = x.pk)));
  if (Z.t === null && !Z.n && !Z.e && !Z.u && !H0.length) return null;
  const p = pks.find(x => x.id === pk);
  return Object.assign(ZapVz({ pk, pn: (p && p.n) || pn, tot: null, left: 0, from, until: "", hist: H0, bk: 1 }, Z), days ? { days } : {});
}
/* the link is gone (closed by the coach, on this phone or another): the last numbers stay, from now on they are counted on the phone as before */
function ZapUl(c) {
  delete c.bk;
  const P = c.pay;
  if (!P) return;
  delete P.bk;
  /* the phone counts one membership: the lessons beside the unlimited one wait for its end (ZapNx) */
  ZapP2(P) || delete P.z;
  if (P.tot == null && !P.until && !(P.left < 0)) {
    P.hist && P.hist.length ? 0 : delete c.pay;
    return;
  }
  P.until || (P.until = q(dt(new Date(), 30)));
  ZapUp(P);
}
function ZapUp(P) {
  P.from || (P.from = mt());
  P.days = Math.max(1, Math.round((z(P.until) - z(P.from)) / 864e5));
  /* «Начать с клиентом» counts by the pack of the phone's list */
  const L = fa(),
    k = L.find(x => x.id === P.pk);
  (!k || !!k.s !== !!P.tot) && (P.pk = (L.find(x => !!x.s === !!P.tot) || L[0]).id);
}
/* booking is closed and the unlimited membership is over: the lessons bought beside it go on */
function ZapNx(P) {
  const Z = P && !P.bk && DvO(P.z) ? P.z : null;
  if (Z && P.until < mt()) {
    Object.assign(P, { tot: Math.max(1, Z.t || 0, Z.n), left: Z.n, until: Z.e || q(dt(new Date(), 30)) });
    (delete P.z, ZapUp(P));
  }
  return P || null;
}
/* «Принять оплату»: the end offered for a linked client, by the rule of the server for orders (days after the unlimited in force, lessons keep a later end) */
function ZapTo(t, d, days, s) {
  const c = Fe(t),
    Z = ZapL(c) && c.pay && DvO(c.pay.z) ? c.pay.z : null,
    e = q(dt(z(Z && Z.u < ZapEv && Z.u > d ? Z.u : d), days));
  return Z && s && Z.e > e ? Z.e : e;
}
/* «Принять оплату» of a linked client: x = {s, until, pk, pn, sum, lb, w, from, days} */
function ZapPd(c, x) {
  const k = ZapL(c),
    P = Object.assign({ pk: "", pn: "", tot: null, left: 0, until: "", hist: [] }, c.pay || {}),
    Z = ZapZp(c.pay),
    id = ZapQi(),
    op = { q: id, op: "pay", cl: k.i, s: x.s, until: x.until, pk: x.pk };
  if (!ZapAd(op)) return !1;
  const u = Object.assign({ s: x.s, q: id, m: Date.now(), k: P.pk || "" }, x.s ? { t: Z.t, e: Z.e } : { u: Z.u });
  delete P.prev;
  Object.assign(ZapVz(P, ZapEf(Z, op)), { pk: x.pk, pn: x.pn, from: x.from, days: x.days, bk: 1 });
  P.hist = [[x.ms, x.sum, x.lb, x.w, x.until, u], ...(P.hist || [])].sort((m, n) => n[0] - m[0]).slice(0, 40);
  c.pay = P;
  an();
  ZapSy();
  return !0;
}
/* a payment is deleted (adj): only its own part changes. Lessons go back as a difference; the last payment of its kind also returns the end that was before it,
   for an earlier one the next payment of the kind remembers that end instead */
function ZapDp(c, i) {
  const k = ZapL(c),
    P = c.pay,
    h = P.hist[i],
    u = DvO(h[5]) ? h[5] : null;
  if (u) {
    /* q comes from the payment itself: deleted on two phones, it is taken off once */
    const x = { q: "d" + (u.q || u.o || u.m.toString(36)), op: "adj", cl: k.i },
      nx = inf =>
        P.hist
          .map(y => y[5])
          .filter(y => DvO(y) && y !== u && !y.s === inf && y.m > u.m)
          .sort((y, v) => y.m - v.m)[0],
      U = nx(!0),
      N = nx(!1),
      dl = -(+u.s || 0) + (+u.l || 0),
      un = !u.s || (u.b && u.u),
      ls = u.s || (u.b && (u.t != null || u.l));
    dl && (x.dl = dl);
    un && !U && (x.uu = u.u || null);
    ls && !N && ((x.tot = u.t || null), (x.until = u.e || null));
    if (Object.keys(x).length > 3 && !ZapAd(x)) return !1;
    un && U && (U.u = u.u);
    ls && N && ((N.t = u.t), (N.e = u.e));
    ZapVz(P, ZapEf(ZapZp(P), x));
    P.hist.some(y => DvO(y[5]) && y[5].m > u.m) || (P.pk = u.k || "");
  }
  P.hist.splice(i, 1);
  an();
  ZapSy();
  return !0;
}
/* «Начать с клиентом» is finished: one lesson of the day; returns the card for the result sheet */
function ZapUs(c, e) {
  const k = ZapL(c),
    x = { q: ("w" + e.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32), op: "use", cl: k.i, d: q(new Date(e.s)) },
    W0 = ZapQg(),
    T = new Set();
  W0.forEach(y => y.op === "use" && y.cl === x.cl && y.q !== x.q && ZapUk(y, T));
  const was = W0.some(y => y.q === x.q) ? "was" : ZapUk(x, new Set(T)).w;
  if (!ZapAd(x))
    return '<div class="paycard bad" style="margin:0 0 12px"><b>💳 ' + a("Занятие не списано: на телефоне нет места") + "</b></div>";
  const P = Object.assign({ pk: "", pn: "", tot: null, left: 0, until: "", hist: [] }, c.pay || {}),
    Z = ZapZp(c.pay);
  was === "new" && Z.n--;
  ZapVz(P, Z);
  P.bk = 1;
  c.pay = P;
  an();
  setTimeout(ZapSy, 300);
  return ZapUc(x.q, was, Z);
}
/* the card of the result sheet; w as in ZapUk */
const ZapUc = (qi0, w0, Z) =>
  '<div class="paycard ' +
  (w0 === "inf" || w0 === "f" ? "ok" : Z.n <= 0 ? "bad" : Z.n <= 2 ? "warn" : "ok") +
  '" data-zapuse="' +
  qi0 +
  '" style="margin:0 0 12px"><b>💳 ' +
  a(
    {
      new: "Списано 1 занятие",
      was: "Занятие за этот день уже списано по записи",
      f: "Занятие не списано: вы отметили «Не списывать»",
      inf: "Занятие не списано: действует безлимит",
    }[w0],
  ) +
  '</b><br><small class="muted">' +
  (w0 === "inf" ? [ZapTu(Z), ZapTn(Z)].filter(Boolean).join(", ") : Z.n < 0 ? a("Долг: ") + TrN(-Z.n) : a("Осталось ") + TrN(Z.n)) +
  "</small></div>";
/* the answer to a workout is the last word: the card was drawn before it (another phone could have marked the booking) */
function ZapUa(id, r) {
  const e = document.querySelector('[data-zapuse="' + id + '"]');
  if (!e || r.dup || !DvO(r.cl) || !DvO(r.cl.lim)) return;
  const h = ZapUc(id, r.st === "f" || r.st === "c" ? "f" : r.inf ? "inf" : r.bk && ZapCh(ZapS(), r.bk) ? "was" : "new", ZapZ(r.cl));
  e.outerHTML === h || (e.outerHTML = h);
}
/* the client is deleted / «Закрыть запись»: future bookings are cancelled without a charge */
function ZapDr(c) {
  const k = ZapL(c);
  return k ? ZapAd({ q: ZapQi(), op: "drop", cl: k.i }) && (ZapSy(), !0) : !0;
}
const ZapWt = c => {
    const k = ZapL(c);
    return !!k && ZapQg().some(x => x.cl === k.i);
  },
  ZapWn = c =>
    ZapWt(c) ? '<p class="note zapwait">⏳ ' + a("Изменения сохранены на телефоне. Отправим, когда появится связь.") + "</p>" : "";

/* ---------- drawing: common ---------- */
const ZapX = () => o._zap || (o._zap = {}),
  ZapSg = kids => '<div class="zapacts">' + kids + "</div>",
  ZapHd = (t, s) => "<h3>" + t + "</h3>" + (s ? '<p class="muted" style="margin:4px 0 12px;font-size:14px">' + s + "</p>" : ""),
  ZapNt = t => '<div class="kbnote" style="margin:0 0 12px"><p>' + t + "</p></div>",
  ZapMe = id => ZapS().me.find(x => x.cl === id) || null,
  /* ch = a lesson was taken for it */
  ZapLb = (b, ch) => {
    const c = ch ? " · " + a("списано") : "";
    return (
      {
        b: [a("Записано"), ""],
        c: [a("Отменено"), "mut"],
        x: [a("Отменено тренером"), "mut"],
        l: [a("Поздняя отмена") + c, "bad"],
        d: [a("Проведено") + c, "ok"],
        n: [a("Не было на тренировке") + c, "bad"],
        f: [a("Не списано"), "mut"],
      }[b.st] || ["", ""]
    );
  };
const ZapVw = {
  zapco: () => ZapCoV(),
  zapset: () => ZapSeV(),
  zapwho: () => ZapWhV(),
  zapcal: () => ZapCaV(),
  zapok: () => ZapOkV(),
  zapcan: () => ZapCnV(),
  zapme: () => ZapMeV(),
  zapbuy: () => ZapBuV(),
  zappay: () => ZapPaV(),
};
/* a sheet opens without an earlier question «tap again»: what it was about may have changed (25.12) */
const ZapO = k => {
  o.confirm = null;
  H(ZapVw[k](), k);
};
/* the open sheet draws itself again and stays where it was; a form is never drawn over what the person types */
function ZapR() {
  const b = w("#sheetBody"),
    p = w(".panel"),
    y0 = p ? p.scrollTop : 0;
  if (!b || w("#sheet").hidden) return;
  if (Jt === "clcard" && o._cln && b.querySelector("#clcardmark:not([data-list])")) return CdRe();
  if (ZapVw[Jt]) {
    const f = document.activeElement;
    if (Jt === "zapset" || (f && b.contains(f) && /^(INPUT|TEXTAREA)$/.test(f.tagName))) return;
    /* what is typed in «another time» stays */
    const X = ZapX(),
      ct = w("#zapct"),
      cd = w("#zapcd");
    (ct && ct.value && (X.ct = ct.value), cd && cd.value !== cd.defaultValue && (X.cd = cd.value));
    b.innerHTML = ZapVw[Jt]();
  } else return;
  (Hd(b), p && (p.scrollTop = y0));
}
function ZapUi() {
  const f = document.activeElement,
    typ = f && /^(INPUT|TEXTAREA)$/.test(f.tagName);
  ZapR();
  !o.act && !typ && Jt !== "clcard" && (o.tab === "train" || o.tab === "hist") && A();
}
/* one request at a time from a button: the second tap waits for the answer of the first */
async function ZapDo(f) {
  const X = ZapX();
  if (X.w) return;
  ((X.w = 1), k("light"), ZapR());
  try {
    return await f();
  } finally {
    ((X.w = 0), ZapR());
  }
}
const ZapDs = () => (ZapX().w ? " disabled" : "");
const ZapFi = (r, t) => {
  (k(r.ok ? "ok" : "warn"), tt(r.ok ? t : ZapEr(r), r.ok ? 2600 : /^unk/.test(r.error) ? 6e3 : 3600));
};

/* ---------- coach: «Запись» ---------- */
const ZapSu = S => !!(S.co && Object.keys(S.co.set.wd).length),
  ZapGt = () => de("coach") || !K.ready || K.plan === "open" || !!K.owner,
  ZapNo = () => $t("coach", a("Запись клиентов доступна в тарифе «Коуч»."), () => {}),
  ZapCn = (S, id) => {
    const c = (o.cl || []).find(x => ZapL(x) && x.bk.i === id),
      r = S.co && S.co.cl.find(x => x.id === id);
    return (c && c.n) || (r && r.nm) || a("Клиент");
  },
  ZapWo = S => (S.co ? S.co.ord.filter(x => x.st === "w" && S.co.cl.some(c => c.id === x.cl)).sort((x, v) => x.at - v.at) : []),
  /* bookings that are shown: cancelled ones and those of removed clients are not */
  ZapBl = (S, f) =>
    S.co ? S.co.bk.filter(b => !["c", "x"].includes(b.st) && S.co.cl.some(c => c.id === b.cl) && f(b)).sort((x, v) => x.t0 - v.t0) : [];
/* the row on the coach's home screen */
function ZapH() {
  if (!ZapOn()) return "";
  const S = ZapS(),
    n = ZapWo(S).length,
    b = ZapBl(S, x => x.st === "b" && x.t1 > ZapNw())[0];
  return (
    '<button class="bwrow zaph" data-a="zapopen"><span class="bi">' +
    Rt.c_cal +
    "</span><span><b>" +
    a("Запись") +
    '</b><br><small class="muted">' +
    (n
      ? '<b class="pst warn">' + a("Оплаты ждут подтверждения: ") + n + "</b>"
      : b
        ? a("Ближайшая: ") + ZapWh(S.co.set.tz, b.t0) + " · " + y(ZapCn(S, b.cl))
        : a(ZapSu(S) ? "Записей пока нет" : "Клиенты сами выбирают время, занятия списываются сами")) +
    '</small></span><span class="go">' +
    a(ZapSu(S) ? "Открыть" : "Настроить") +
    "</span></button>"
  );
}
function ZapOr(S, x) {
  const c = o.confirm === "zapno" + x.id;
  return (
    '<div class="paycard warn zapord"><div class="eyebrow">' +
    a("Ждёт подтверждения") +
    "</div><b>" +
    y(ZapCn(S, x.cl)) +
    '</b><p class="muted">' +
    y(x.pack.n) +
    " · " +
    ZapPr(x.pack.price) +
    '</p><button class="btn primary wide" data-a="zaporder" data-x="' +
    x.id +
    '|1"' +
    ZapDs() +
    ">" +
    a("Оплата получена") +
    '</button><button class="btn wide' +
    (c ? " danger" : "") +
    '" data-a="zaporder" data-x="' +
    x.id +
    '|0"' +
    ZapDs() +
    ">" +
    a(c ? "Нажмите ещё раз: оплаты нет" : "Не получена") +
    "</button></div>"
  );
}
function ZapRo(S, b, nm) {
  const X = ZapX(),
    on = X.o === b.id,
    lb = ZapLb(b, ZapCh(S, b.id)),
    past = b.t0 <= ZapNw(),
    bt0 = (st, t) =>
      '<button data-a="zapmk" data-x="' +
      b.id +
      "|" +
      st +
      '" aria-pressed="' +
      (b.st === st) +
      '"' +
      ZapDs() +
      "><b>" +
      a(t) +
      "</b></button>";
  return (
    '<div class="zaprow' +
    (on ? " on" : "") +
    '"><button class="zapmain" data-a="zapb" data-x="' +
    b.id +
    '" aria-expanded="' +
    on +
    '"><b class="zaptm">' +
    (nm ? "" : "<small>" + E(b.d) + "</small>") +
    ZapPt(S.co.set.tz, b.t0).h +
    "</b><span><b>" +
    y(nm ? ZapCn(S, b.cl) : a(past && b.st === "b" ? "Идёт или закончилась" : "Тренировка")) +
    '</b><small class="pst ' +
    lb[1] +
    '">' +
    lb[0] +
    '</small></span><span class="go">' +
    (on ? "▴" : "▾") +
    "</span></button>" +
    (on
      ? ZapSg(
          (b.st === "l"
            ? '<button class="btn wide" data-a="zapmk" data-x="' + b.id + '|f"' + ZapDs() + ">" + a("Не списывать") + "</button>"
            : past
              ? '<div class="seg zapseg">' + bt0("d", "Было") + bt0("n", "Не было") + bt0("f", "Не списывать") + "</div>"
              : '<button class="btn wide danger" data-a="zapcx" data-x="' +
                b.id +
                '"' +
                ZapDs() +
                ">" +
                a(o.confirm === "zapcx" + b.id ? "Нажмите ещё раз, чтобы отменить" : "Отменить запись") +
                '</button><p class="note">' +
                a("Занятие не спишется. Клиент получит сообщение.") +
                "</p>") +
            (nm ? '<button class="link" data-a="clcardh" data-x="' + y(ZapCn(S, b.cl)) + '">' + a("Карточка клиента") + " ›</button>" : ""),
        )
      : "") +
    "</div>"
  );
}
function ZapCoV() {
  const S = ZapS(),
    X = ZapX();
  if (!S.co || !ZapSu(S)) {
    return (
      ZapHd(
        "📅 " + a("Запись"),
        a("Клиент сам выбирает свободное время. После тренировки занятие списывается само, даже если клиент не пришёл."),
      ) +
      '<button class="btn primary wide" data-a="zapset">' +
      a("Указать дни и часы") +
      "</button>"
    );
  }
  const tz = S.co.set.tz,
    td = ZapTd(tz),
    W1 = ZapWo(S),
    up = ZapBl(S, b => b.d >= td),
    old = ZapBl(S, b => b.d < td && (b.st === "b" || b.d >= S.co.clr)).reverse(),
    hn = X.hn || 50,
    day = L => {
      const D = [];
      L.forEach(b => {
        const g = D[D.length - 1];
        g && g.d === b.d ? g.l.push(b) : D.push({ d: b.d, l: [b] });
      });
      return D.map(
        g =>
          '<div class="zapday"><h2>' +
          (g.d === td ? a("Сегодня") + ", " + R(z(g.d)) : La(g.d)) +
          "</h2>" +
          g.l.map(b => ZapRo(S, b, 1)).join("") +
          "</div>",
      ).join("");
    };
  return (
    '<div class="h2row" style="margin-top:0"><h3>📅 ' +
    a("Запись") +
    '</h3><button class="link" data-a="zapset">' +
    a("Настройки") +
    "</button></div>" +
    (S.co.act ? "" : ZapNt(a("Тариф «Коуч» закончился: клиенты не могут записаться."))) +
    (S.co.set.on ? "" : ZapNt(a("Клиенты сейчас не могут записаться. Включите запись в настройках."))) +
    W1.map(x => ZapOr(S, x)).join("") +
    '<button class="btn primary wide" style="margin:4px 0 6px" data-a="zapwho">+ ' +
    a("Записать клиента") +
    "</button>" +
    (tz && ZapMn(tz, ZapNw()) ? '<p class="note">' + ZapF("Время: {c}", { c: y(ZapCt(tz)) }) + "</p>" : "") +
    (up.length
      ? day(up)
      : '<p class="gnote">' +
        a(S.co.cl.length ? "Записей пока нет." : "Откройте запись в карточке клиента, и клиент сможет выбрать время.") +
        "</p>") +
    (old.length
      ? '<button class="btn wide" style="margin-top:14px" data-a="zapold" aria-expanded="' +
        !!X.h +
        '">' +
        a("Прошедшие") +
        " · " +
        old.length +
        " " +
        (X.h ? "▴" : "▾") +
        "</button>" +
        (X.h
          ? '<button class="btn wide zapclr' +
            (o.confirm === "zapclr" ? " danger" : "") +
            '" data-a="zapclr"' +
            ZapDs() +
            ">" +
            a(o.confirm === "zapclr" ? "Нажмите ещё раз, чтобы очистить" : "Очистить список") +
            "</button>" +
            day(old.slice(0, hn)) +
            (old.length > hn ? '<button class="btn wide" style="margin-top:14px" data-a="zapoldm">' + a("Показать ещё") + "</button>" : "")
          : "")
      : "")
  );
}
function ZapWhV() {
  const S = ZapS(),
    L = ClR().filter(c => c.n && !_i(c.n));
  return (
    ZapHd(a("Кого записать?")) +
    (L.length
      ? '<div class="stack" style="gap:8px">' +
        L.map(c => {
          const k = ZapL(c);
          return (
            '<button class="bwrow" style="margin:0" data-a="' +
            (k ? "zapnew" : "zapinv") +
            '" data-x="' +
            y(c.n) +
            '"' +
            ZapDs() +
            "><span><b>" +
            y(c.n) +
            '</b><br><small class="muted">' +
            (k ? y((Po(c.n).l || [Po(c.n).t]).join(", ")) : a("запись не открыта")) +
            '</small></span><span class="go">' +
            a(k ? "Выбрать время" : "Открыть запись") +
            "</span></button>"
          );
        }).join("") +
        "</div>"
      : '<p class="gnote">' + a("Добавьте первого клиента") + "</p>") +
    ""
  );
}
/* the block in the client card */
function ZapC(t) {
  if (!ZapOn() || _i(t)) return "";
  const S = ZapS(),
    c = Fe(t),
    k0 = ZapL(c),
    hd = r => '<div class="h2row" style="margin-top:16px"><h2>' + a("Запись") + "</h2>" + r + "</div>";
  if (!k0)
    return (
      hd("") +
      '<button class="bwrow zapinv" style="margin-top:0" data-a="zapinv" data-x="' +
      y(t) +
      '"' +
      ZapDs() +
      '><span class="bi">' +
      Rt.c_cal +
      "</span><span><b>" +
      a("Открыть запись") +
      '</b><br><small class="muted">' +
      a("Клиент сам выбирает время и видит остаток занятий") +
      '</small></span><span class="go">›</span></button>'
    );
  const L = S.co ? ZapBl(S, b => b.cl === k0.i) : [],
    n = ZapNw(),
    up = L.filter(b => b.t1 > n && b.st === "b"),
    old = L.filter(b => !up.includes(b) && b.t0 > n - 14 * 86400)
      .reverse()
      .slice(0, 3),
    cf = o.confirm === "zapclose";
  return (
    hd('<button class="link" data-a="zapnew" data-x="' + y(t) + '">+ ' + a("Записать") + "</button>") +
    ZapWo(S)
      .filter(x => x.cl === k0.i)
      .map(x => ZapOr(S, x))
      .join("") +
    (k0.t
      ? ""
      : '<div class="cnote" style="margin:0 0 10px"><span style="flex:1">' +
        a("Клиент ещё не открыл ссылку для записи") +
        '</span><button class="btn" data-a="zaplink" data-x="' +
        y(t) +
        '">' +
        a("Отправить") +
        "</button></div>") +
    (up.length ? up.map(b => ZapRo(S, b)).join("") : '<p class="gnote" style="margin:0 0 6px">' + a("Записей пока нет.") + "</p>") +
    old.map(b => ZapRo(S, b)).join("") +
    '<button class="link zapcl' +
    (cf ? " on" : "") +
    '" data-a="zapclose" data-x="' +
    y(t) +
    '"' +
    ZapDs() +
    ">" +
    a(cf ? "Нажмите ещё раз: будущие записи отменятся" : "Закрыть запись этому клиенту") +
    "</button>"
  );
}

/* ---------- coach: settings ---------- */
const ZapDd = () => {
  const S = ZapS(),
    s = S.co && S.co.set,
    ok = ZapSu(S),
    wd = ok ? JSON.parse(JSON.stringify(s.wd)) : { 1: [["09:00", "20:00"]] },
    ds = ok ? Object.keys(wd).map(Number) : [1, 2, 3, 4, 5],
    iv = JSON.parse(JSON.stringify(wd[ds[0]])),
    pk = s && s.packs.length ? s.packs : ok ? [] : fa().map(x => ({ id: x.id, n: a(x.n), s: x.s, price: x.price, days: x.days }));
  return {
    v: s ? s.v : 0,
    on: ok ? s.on : 1,
    tz: ok ? s.tz : ZapPz(),
    ds,
    iv,
    wd,
    df: ok && ds.some(d => JSON.stringify(wd[d]) !== JSON.stringify(iv)) ? 1 : 0,
    len: s ? s.len : 60,
    cut: s ? s.cut : 12,
    off: s ? s.off.slice() : [],
    pk: JSON.parse(JSON.stringify(pk)),
    how: (s && s.how) || "",
  };
};
/* what is typed goes to the draft before the form is drawn again */
function ZapHv() {
  const D = o._zs;
  if (!D || Jt !== "zapset") return;
  document.querySelectorAll("#sheetBody [data-z]").forEach(e => {
    const [k0, i, j, m] = e.dataset.z.split(":"),
      v = e.value;
    k0 === "iv"
      ? D.iv[i] && (D.iv[i][j] = v)
      : k0 === "wd"
        ? D.wd[i] && D.wd[i][j] && (D.wd[i][j][m] = v)
        : k0 === "pk"
          ? D.pk[i] && (D.pk[i][j] = v)
          : (D[k0] = v);
  });
}
function ZapSd() {
  const p = w(".panel"),
    y0 = p ? p.scrollTop : 0;
  w("#sheetBody").innerHTML = ZapSeV();
  p && (p.scrollTop = y0);
}
function ZapSeV() {
  const D = o._zs || (o._zs = ZapDd()),
    tm = (v, z0) => '<input class="field" type="time" data-z="' + z0 + '" value="' + y(v) + '" aria-label="' + a("Время") + '">',
    iv = (L, k0) =>
      L.map(
        (x, i) =>
          '<div class="zapiv">' +
          tm(x[0], k0 + ":" + i + ":0") +
          "<span>–</span>" +
          tm(x[1], k0 + ":" + i + ":1") +
          (L.length > 1
            ? '<button class="zapx" data-a="zapix" data-x="' + k0 + ":" + i + '" aria-label="' + a("Удалить") + '">×</button>'
            : "") +
          "</div>",
      ).join("") +
      (L.length < 4
        ? '<button class="link" data-a="zapia" data-x="' + k0 + '">+ ' + a("Добавить часы (после перерыва)") + "</button>"
        : ""),
    num = (l, z0, v, m) =>
      '<label><span class="flabel">' +
      l +
      '</span><input class="field" inputmode="numeric" maxlength="' +
      (m || 3) +
      '" data-z="' +
      z0 +
      '" value="' +
      y(v) +
      '"></label>',
    pz = ZapPz(),
    ds = D.ds.slice().sort();
  return (
    ZapHd("⚙️ " + a("Настройки записи")) +
    '<div class="seg two" style="grid-template-columns:1fr 1fr;margin-bottom:14px">' +
    [
      [1, "Запись открыта"],
      [0, "Запись закрыта"],
    ]
      .map(x => '<button data-a="zapsw" data-x="' + x[0] + '" aria-pressed="' + (!!D.on === !!x[0]) + '"><b>' + a(x[1]) + "</b></button>")
      .join("") +
    '</div><span class="flabel">' +
    a("Рабочие дни") +
    '</span><div class="seg zapwd">' +
    le
      .map((l, i) => '<button data-a="zapwd" data-x="' + (i + 1) + '" aria-pressed="' + ds.includes(i + 1) + '"><b>' + l + "</b></button>")
      .join("") +
    '</div><span class="flabel" style="margin-top:12px">' +
    a("Часы") +
    "</span>" +
    (D.df
      ? ds.map(d => '<div class="zapdd"><b>' + Ee[d - 1] + "</b>" + iv(D.wd[d] || [], "wd:" + d) + "</div>").join("")
      : iv(D.iv, "iv")) +
    (ds.length > 1
      ? '<button class="link" style="display:block;margin-top:6px" data-a="zapdf">' +
        a(D.df ? "Одинаковые часы во все дни" : "Разные часы по дням") +
        "</button>"
      : "") +
    '<div class="fform payf" style="margin-top:14px">' +
    num(a("Тренировка, мин"), "len", D.len) +
    num(a("Отмена без списания, ч"), "cut", D.cut) +
    '</div><p class="note" style="margin-top:4px">' +
    a("Отмена позже этого срока или неявка списывает занятие. Новый срок действует для новых записей.") +
    '</p><span class="flabel" style="margin-top:14px">' +
    a("Выходные даты") +
    '</span><div class="zapoff">' +
    D.off
      .map(
        (d, i) =>
          '<button data-a="zapox" data-x="' + i + '" aria-label="' + a("Удалить") + " " + R(z(d)) + '">' + R(z(d)) + " <i>×</i></button>",
      )
      .join("") +
    '</div><input class="field" type="date" id="zapod" min="' +
    mt() +
    '" aria-label="' +
    a("Добавить дату") +
    '"><h2 style="margin-top:20px">' +
    a("Абонементы") +
    "</h2>" +
    D.pk
      .map(
        (p, i) =>
          '<div class="zappk"><div class="zapph"><input class="field" maxlength="40" data-z="pk:' +
          i +
          ':n" value="' +
          y(p.n) +
          '" aria-label="' +
          a("Название") +
          '"><button class="zapx" data-a="zappx" data-x="' +
          i +
          '" aria-label="' +
          a("Удалить") +
          '">×</button></div><div class="fform payf">' +
          num(a("Занятий"), "pk:" + i + ":s", p.s) +
          num(a("Цена, грн"), "pk:" + i + ":price", p.price, 7) +
          num(a("Дней"), "pk:" + i + ":days", p.days, 4) +
          "</div></div>",
      )
      .join("") +
    (D.pk.length < 12 ? '<button class="btn wide" data-a="zappa">+ ' + a("Добавить абонемент") + "</button>" : "") +
    '<p class="note" style="margin-top:6px">' +
    a("0 занятий — без лимита. 0 дней — без срока.") +
    '</p><label class="flabel" for="zaphow" style="margin-top:16px">' +
    a("Как оплатить") +
    '</label><textarea class="field zaphow" id="zaphow" data-z="how" maxlength="300" rows="3" placeholder="' +
    a("Например: карта 0000 0000 0000 0000, имя получателя") +
    '">' +
    y(D.how) +
    '</textarea><p class="note" style="margin-top:4px">' +
    a("Это увидят только ваши клиенты. Деньги приходят вам напрямую, Million их не принимает.") +
    '</p><p class="note">' +
    a("Часовой пояс: ") +
    "<b>" +
    y(ZapCt(D.tz)) +
    "</b>" +
    (ZapPt(D.tz, ZapNw()).h !== ZapPt(pz, ZapNw()).h
      ? ' · <button class="link" data-a="zaptz">' + ZapF("Взять с телефона: {c}", { c: y(ZapCt(pz)) }) + "</button>"
      : "") +
    '</p><div class="err" id="zaperr" role="alert"></div><button class="btn primary wide" data-a="zapsave"' +
    ZapDs() +
    ">" +
    a(ZapX().w ? "Сохраняем…" : "Сохранить") +
    "</button>"
  );
}
/* the draft → what the server takes, or {e: what is wrong} */
function ZapBd(D) {
  const wd = {},
    t0 = /^([01]\d|2[0-3]):[0-5]\d$/,
    int = (v, m, M) => (/^\d+$/.test(String(v).trim()) && +v >= m && +v <= M ? +v : null);
  if (!D.ds.length) return { e: a("Выберите хотя бы один рабочий день.") };
  for (const d of D.ds) {
    const L = (D.df ? D.wd[d] || [] : D.iv).map(x => x.slice()).sort((x, v) => (x[0] < v[0] ? -1 : 1));
    if (!L.length || L.some((x, i) => !t0.test(x[0]) || !t0.test(x[1]) || x[0] >= x[1] || (i && x[0] < L[i - 1][1])))
      return { e: a("Проверьте часы: начало раньше конца, без пересечений.") };
    wd[d] = L;
  }
  const len = int(D.len, 15, 240),
    cut = int(D.cut, 0, 168),
    pk = [];
  if (len === null) return { e: a("Длительность тренировки — от 15 до 240 минут.") };
  if (cut === null) return { e: a("Отмена без списания — от 0 до 168 часов.") };
  for (const p of D.pk) {
    const n = String(p.n || "").trim(),
      s = int(p.s, 0, 999),
      pr0 = int(String(p.price).replace(/[\s\u00a0]/g, ""), 0, 9999999),
      dy = int(p.days, 0, 3650);
    if (!n || s === null || pr0 === null || dy === null) return { e: a("Проверьте абонементы: название, занятия, цена, дни.") };
    pk.push({ id: p.id, n, s, price: pr0, days: dy });
  }
  return { b: { on: D.on ? 1 : 0, tz: D.tz, len, cut, wd, off: D.off, packs: pk, how: String(D.how || "").trim(), v: D.v } };
}

/* the settings `c` of the server are the ones that were sent (`cleanSet` there drops past days off, sorts, cuts long texts) */
function ZapSm(c, b) {
  const t = (v, n) =>
      String(v || "")
        .trim()
        .slice(0, n),
    f = x =>
      JSON.stringify([
        +x.on ? 1 : 0,
        x.tz,
        x.len,
        x.cut,
        [1, 2, 3, 4, 5, 6, 7].map(d => (x.wd && x.wd[d]) || []),
        [...new Set(x.off || [])].filter(d => d >= ZapTd(b.tz)).sort(),
        (x.packs || []).map(p => [p.id, t(p.n, 40), p.s, p.price, p.days]),
        t(x.how, 300),
      ]);
  return f(c) === f(b);
}

/* ---------- choosing a time (client: one free time of the schedule, then a confirmation; coach: several times on one sheet, also any other time) ---------- */
const ZapCtx = () => {
    const X = ZapX(),
      S = ZapS();
    if (X.co) {
      const r = S.co && S.co.cl.find(c => c.id === X.cl);
      return (
        r && {
          co: 1,
          tz: S.co.set.tz,
          cut: S.co.set.cut,
          len: S.co.set.len,
          nm: ZapCn(S, X.cl),
          Z: ZapZ(r),
          p: r.pend,
        }
      );
    }
    const m = ZapMe(X.cl);
    return m && { co: 0, tz: m.tz, cut: m.cut, len: m.len, nm: m.coach, Z: ZapZ(m), p: m.pend };
  },
  ZapGn = () =>
    '<p class="gnote">' + a("Запись к тренеру закрыта.") + '</p><button class="btn wide" data-a="close">' + a("Закрыть") + "</button>";
/* page = 14 days from the Monday of this week */
const ZapPg = (tz, n) => {
  const td = ZapTd(tz),
    m = da(td),
    d0 = q(dt(z(m), 14 * n)),
    d1 = q(dt(z(m), 14 * n + 13)),
    fr = d0 < td ? td : d0;
  return { d0, d1, fr, n: Math.round((z(d1) - z(fr)) / 864e5) + 1, td };
};
async function ZapLd() {
  const X = ZapX(),
    C = ZapCtx();
  if (!C) return;
  const P = ZapPg(C.tz, X.pg),
    key = X.cl + "|" + P.fr;
  X.sl = { key };
  ZapR();
  const r = await ZapQ("slots", { cl: X.cl, from: P.fr, days: P.n });
  if (!X.sl || X.sl.key !== key) return;
  if (!r.ok) X.sl = { key, er: ZapEr(r) };
  else {
    const D = {};
    let ov = 0;
    (Array.isArray(r.days) ? r.days : []).forEach(x => {
      D[x.d] = (Array.isArray(x.t) ? x.t : []).filter(t => Number.isFinite(t));
      !C.co && D[x.d].length && !ZapMay(C.Z, C.p, x.d) && ((D[x.d] = []), (ov = 1));
    });
    X.sl = { key, D, on: r.on, ov };
    (X.d && D[X.d] && D[X.d].length) || (X.d = Object.keys(D).find(d => D[d].length) || "");
  }
  ZapR();
}
/* coach: the chosen times and one button for all of them (owner 27.12) */
function ZapPk(X, C) {
  const T = X.ts || [];
  if (!T.length) return "";
  const fee = T.filter(t => !(C.Z.u >= ZapPt(C.tz, t).d)).length,
    fr = Math.max(0, C.Z.n - C.p);
  return (
    '<div class="zappick"><h2>' +
    a("Выбрано") +
    " · " +
    T.length +
    '</h2><div class="zapchs">' +
    T.map(
      t =>
        '<button class="zapch" data-a="zapuns" data-x="' +
        t +
        '" aria-label="' +
        a("Убрать") +
        " " +
        ZapWh(C.tz, t) +
        '"' +
        ZapDs() +
        "><span>" +
        ZapWh(C.tz, t) +
        "</span><i>✕</i></button>",
    ).join("") +
    '</div><p class="note">' +
    a(T.length > 1 ? "Клиент получит одно сообщение обо всех тренировках." : "Клиент получит сообщение.") +
    " " +
    (fee ? ZapF("После тренировок спишется: {n}.", { n: ZapN(fee) }) : a("Безлимит: занятия не спишутся.")) +
    (fee > fr
      ? " <b>" + (fr ? ZapF("Свободно только {n}, останется долг.", { n: ZapN(fr) }) : a("Свободных занятий нет, останется долг.")) + "</b>"
      : "") +
    '</p><button class="btn primary wide" data-a="zapgom"' +
    ZapDs() +
    ">" +
    (X.w ? a("Записываем…") : a("Записать") + (T.length > 1 ? " · " + T.length : "")) +
    "</button></div>"
  );
}
/* a tap on a button does not take the focus from a field on iPhone, and ZapR() never draws over a field */
const ZapBr = () => {
  const f = document.activeElement;
  f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && f.blur();
};
/* coach: choose the time t or take it back */
function ZapTg(t, add) {
  const X = ZapX(),
    C = ZapCtx(),
    T = X.ts || [];
  if (!C || X.w) return;
  if (T.includes(t)) {
    if (add) return tt(a("Это время уже выбрано"));
    X.ts = T.filter(x => x !== t);
  } else {
    if (T.some(x => Math.abs(x - t) < C.len * 60)) return (k("warn"), tt(a("Пересекается с выбранным временем"), 3600));
    if (((ZapS().co || {}).bk || []).some(b => b.cl === X.cl && b.st === "b" && b.t0 === t))
      return (k("warn"), tt(a("Клиент уже записан на это время"), 3600));
    if (T.length >= 20) return (k("warn"), tt(a("За один раз можно записать до 20 тренировок."), 3600));
    X.ts = [...T, t].sort((x, v) => x - v);
  }
  (k("light"), ZapBr(), ZapR());
}
function ZapCaV() {
  const X = ZapX(),
    C = ZapCtx();
  if (!C) return ZapGn();
  const P = ZapPg(C.tz, X.pg),
    L = X.sl || {},
    D = L.D || {},
    dif = !!ZapMn(C.tz, ZapNw()),
    T = X.ts || [],
    any = Object.keys(D).some(d => D[d].length);
  let h =
    ZapHd(
      a("Выберите время"),
      (C.co ? a("Клиент") : a("Тренер")) +
        ": <b>" +
        y(C.nm) +
        "</b> · " +
        C.len +
        " " +
        a("мин") +
        (C.co ? "<br>" + a("Можно выбрать несколько дней и часов.") : ""),
    ) +
    '<div class="week zapcal"><div class="week-head"><button data-a="zappg" data-x="-1" aria-label="' +
    a("Раньше") +
    '"' +
    (X.pg ? "" : " disabled") +
    ">‹</button><div><b>" +
    R(z(P.d0)) +
    " – " +
    R(z(P.d1)) +
    "</b></div>" +
    '<button data-a="zappg" data-x="1" aria-label="' +
    a("Позже") +
    '"' +
    (X.pg < (C.co ? 25 : 4) ? "" : " disabled") +
    '>›</button></div><div class="mgrid">' +
    le.map(x => '<span class="wh">' + x + "</span>").join("");
  for (let i = 0; i < 14; i++) {
    const d = q(dt(z(P.d0), i)),
      f = (D[d] || []).length,
      s = C.co ? T.filter(t => ZapPt(C.tz, t).d === d).length : 0;
    h +=
      '<button class="mday' +
      (d === P.td ? " today" : "") +
      (f ? " zapfr" : " past") +
      '" data-a="zapday" data-x="' +
      d +
      '" aria-pressed="' +
      (X.d === d && !!f) +
      '"' +
      (f ? "" : " disabled") +
      ">" +
      z(d).getDate() +
      '<span class="dots">' +
      (f ? '<i class="cl"></i>' : "") +
      "</span>" +
      (s ? '<b class="zapn">' + s + "</b>" : "") +
      "</button>";
  }
  h += "</div></div>";
  if (L.er) h += '<p class="gnote">' + L.er + '</p><button class="btn wide" data-a="zapre">' + a("Повторить") + "</button>";
  else if (!L.D) h += '<p class="gnote" role="status">' + a("Загружаем…") + "</p>";
  else if (!any)
    h +=
      '<p class="gnote">' +
      a(
        !C.co && !L.on
          ? "Тренер сейчас не принимает записи."
          : L.ov
            ? "Свободного времени до конца абонемента нет."
            : "Свободного времени в эти дни нет. Посмотрите следующие.",
      ) +
      "</p>";
  else if (X.d && D[X.d])
    h +=
      '<div class="h2row" style="margin-top:16px"><h2>' +
      La(X.d) +
      "</h2></div>" +
      (dif
        ? '<p class="note" style="margin:-4px 2px 8px">' +
          ZapF("Время тренера ({c}). Ниже мелко — ваше время.", { c: y(ZapCt(C.tz)) }) +
          "</p>"
        : "") +
      '<div class="zapts">' +
      D[X.d]
        .map(t => {
          const m = ZapMn(C.tz, t);
          return (
            '<button data-a="zaptime" data-x="' +
            t +
            '"' +
            (C.co ? ' aria-pressed="' + T.includes(t) + '"' + ZapDs() : "") +
            "><b>" +
            ZapPt(C.tz, t).h +
            "</b>" +
            (m ? "<small>" + m + "</small>" : "") +
            "</button>"
          );
        })
        .join("") +
      "</div>";
  /* free days after the end of the membership are not offered: say why */
  if (L.ov && any && ZapLd1(C.Z, C.p))
    h += '<p class="note zapov">' + ZapF("Дни после {d} — с новым абонементом.", { d: "<b>" + R(z(ZapLd1(C.Z, C.p))) + "</b>" }) + "</p>";
  if (C.co)
    h +=
      ZapPk(X, C) +
      '<h2 style="margin-top:18px">' +
      a("Другое время") +
      '</h2><div class="fform payf zapoth"><label><span class="flabel">' +
      a("Дата") +
      '</span><input class="field" type="date" id="zapcd" min="' +
      P.td +
      '" value="' +
      (X.cd || X.d || P.td) +
      '"></label><label><span class="flabel">' +
      a("Начало") +
      '</span><input class="field" type="time" id="zapct" value="' +
      (X.ct || "10:00") +
      '"></label></div><button class="btn wide" style="margin-top:8px" data-a="zapother"' +
      ZapDs() +
      ">" +
      a("Добавить это время") +
      "</button>";
  return h;
}
function ZapOkV() {
  const X = ZapX(),
    C = ZapCtx();
  if (!C || C.co || !X.t) return ZapGn();
  const p = ZapPt(C.tz, X.t),
    m = ZapMn(C.tz, X.t),
    fr = X.t - C.cut * 3600,
    late = fr <= ZapNw(),
    fee = !(C.Z.u >= p.d);
  return (
    ZapHd(a("Подтвердите запись")) +
    '<div class="paycard zapbig"><b>' +
    La(p.d) +
    '</b><b class="zaphm">' +
    p.h +
    "</b>" +
    (m ? '<p class="muted">' + a("у вас") + " " + m + "</p>" : "") +
    '<p class="muted">' +
    a("Тренер") +
    ": " +
    y(C.nm) +
    " · " +
    C.len +
    " " +
    a("мин") +
    "</p></div>" +
    (late
      ? '<div class="zapwarn" role="alert"><b>⚠️ ' +
        a(fee ? "Отменить без списания уже нельзя" : "Отменить без отметки уже нельзя") +
        "</b><p>" +
        ZapF("До начала меньше {h} ч.", { h: C.cut }) +
        "</p></div>"
      : '<p class="note zapfree">✓ ' +
        ZapF(fee ? "Отменить без списания можно до {t}." : "Отменить можно до {t}.", { t: "<b>" + ZapWm(C.tz, fr) + "</b>" }) +
        "</p>" +
        (fee ? '<p class="note">' + a("Если не прийти, занятие спишется.") + "</p>" : "")) +
    '<button class="btn primary wide" style="margin-top:14px" data-a="zapgo"' +
    ZapDs() +
    ">" +
    a(X.w ? "Записываем…" : "Записаться") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="zapcal">' +
    a("Другое время") +
    "</button>"
  );
}

/* ---------- client: «Запись» in «Для себе» ---------- */
const ZapFb = m => m.bk.filter(b => b.st === "b" && b.t1 > ZapNw()).sort((x, v) => x.t0 - v.t0),
  /* why the client cannot book now; "" = can */
  ZapWy = m =>
    !m.on
      ? a("Тренер сейчас не принимает записи.")
      : ZapLd1(ZapZ(m), m.pend) >= ZapTd(m.tz)
        ? ""
        : ZapIn(ZapZ(m), ZapTd(m.tz)) || (m.bal - m.pend > 0 && m.lim.until)
          ? a("Срок абонемента закончился.")
          : a(m.pend && m.bal > 0 ? "Все занятия уже распределены по записям." : "Свободных занятий нет.");
function ZapM() {
  if (!ZapOn() || o.act) return "";
  return ZapS()
    .me.map(m => {
      const b = ZapFb(m)[0],
        w1 = m.ord.some(x => x.st === "w");
      return (
        '<button class="bwrow zaph" data-a="zapme" data-x="' +
        m.cl +
        '"><span class="bi">' +
        Rt.c_cal +
        "</span><span><b>" +
        a("Запись") +
        " · " +
        y(m.coach) +
        '</b><br><small class="muted">' +
        (b ? a("Ближайшая: ") + ZapWm(m.tz, b.t0) : w1 ? a("Ждём подтверждения тренера") : ZapWy(m) || a("Выберите время тренировки")) +
        '</small></span><span class="go">›</span></button>'
      );
    })
    .join("");
}
const ZapHw = m =>
  m.how
    ? '<div class="zaphb"><span class="flabel">' +
      a("Как оплатить") +
      '</span><p id="zaphwt">' +
      y(m.how).replace(/\n/g, "<br>") +
      '</p><button class="btn wide" data-a="zapcopy" data-x="' +
      m.cl +
      '">📋 ' +
      a("Скопировать") +
      "</button></div>"
    : '<p class="note">' + a("Как оплатить, уточните у тренера.") + "</p>";
function ZapMeV() {
  const X = ZapX(),
    m = ZapMe(X.cl);
  if (!m) return ZapGn();
  const L = ZapFb(m),
    wy = ZapWy(m),
    od = m.ord.filter(x => x.st === "w")[0],
    old = m.bk
      .filter(b => !L.includes(b))
      .sort((x, v) => v.t0 - x.t0)
      .slice(0, 5),
    td = ZapTd(m.tz),
    Z = ZapZ(m),
    inf = ZapIn(Z, td),
    no0 = !inf && Z.t === null && !Z.n,
    end = inf ? (Z.u === ZapEv ? "" : Z.u) : Z.e,
    st = Z.n < 0 || (end && end < td) ? "bad" : !inf && Z.n <= 2 ? "warn" : "ok",
    cf = o.confirm === "zapleave";
  return (
    ZapHd("📅 " + a("Запись"), a("Тренер") + ": <b>" + y(m.coach) + "</b>") +
    '<div class="paycard ' +
    (no0 ? "" : st) +
    '"><div class="eyebrow">' +
    a("Абонемент") +
    '</div><b class="zapbal">' +
    (inf
      ? end < td
        ? a("Без лимита занятий")
        : ZapTu(Z)
      : no0
        ? a("Абонемента пока нет")
        : Z.n < 0
          ? a("Долг: ") + ZapN(-Z.n)
          : a("Осталось: ") + ZapN(Z.n)) +
    "</b>" +
    (inf && Z.n ? '<p class="zapnx">' + ZapTn(Z) + "</p>" : "") +
    (end && (!inf || end < td) ? '<p class="muted">' + a("действует до ") + "<b>" + R(z(end)) + "</b></p>" : "") +
    (m.pend && Z.n > 0
      ? '<p class="muted">' +
        (inf
          ? ZapF("Из них уже занято записями: {p}.", { p: m.pend })
          : ZapF("Записей впереди: {p}. Ещё можно записаться: {f}.", { p: m.pend, f: Math.max(0, Z.n - m.pend) })) +
        "</p>"
      : "") +
    "</div>" +
    (od
      ? '<div class="paycard warn zapwtg"><div class="eyebrow">⏳ ' +
        a("Ждём подтверждения тренера") +
        "</div><b>" +
        y(od.pack.n) +
        " · " +
        ZapPr(od.pack.price) +
        "</b>" +
        ZapHw(m) +
        "</div>"
      : "") +
    (wy ? '<p class="gnote zapwhy">' + wy + "</p>" : "") +
    (wy ? "" : '<button class="btn primary wide" style="margin-top:12px" data-a="zapbook">' + a("Записаться") + "</button>") +
    (m.on && m.packs.length && !od
      ? '<button class="btn wide' +
        (wy ? " primary" : "") +
        '" style="margin-top:8px" data-a="zapbuy" data-x="' +
        m.cl +
        '">' +
        a("Купить абонемент") +
        "</button>"
      : "") +
    '<h2 style="margin-top:20px">' +
    a("Мои записи") +
    (L.length ? " · " + L.length : "") +
    "</h2>" +
    (L.length
      ? L.map(
          b =>
            '<div class="bwrow zapmy"><span><b>' +
            ZapWh(m.tz, b.t0) +
            "</b>" +
            (ZapMn(m.tz, b.t0) ? '<br><small class="muted">' + a("у вас") + " " + ZapMn(m.tz, b.t0) + "</small>" : "") +
            "</span>" +
            (b.t0 > ZapNw()
              ? '<button class="go" data-a="zapcanc" data-x="' + b.id + '">' + LT(["Отменить", "Скасувати", "Cancel"]) + "</button>"
              : '<span class="go">' + a("идёт") + "</span>") +
            "</div>",
        ).join("")
      : '<p class="gnote">' + a("Записей пока нет.") + "</p>") +
    (old.length
      ? '<h2 style="margin-top:20px">' +
        a("История") +
        '</h2><div class="zaphist">' +
        old
          .map(b => {
            /* only what is certain: a day of the unlimited membership may have been charged before that one was bought */
            const l = ZapLb(b, !(Z.u >= b.d));
            return "<p><span>" + ZapWh(m.tz, b.t0) + '</span><b class="pst ' + l[1] + '">' + l[0] + "</b></p>";
          })
          .join("") +
        "</div>"
      : "") +
    '<button class="link zapcl' +
    (cf ? " on" : "") +
    '" data-a="zapleave" data-x="' +
    m.cl +
    '"' +
    ZapDs() +
    ">" +
    (cf
      ? X.ln
        ? X.li
          ? ZapF("Поздних отмен: {n}, занятия не спишутся. Нажмите ещё раз, чтобы отключиться", { n: X.ln })
          : ZapF("За поздние отмены спишем {n}. Нажмите ещё раз, чтобы отключиться", { n: ZapN(X.ln) })
        : a("Нажмите ещё раз: все записи отменятся")
      : a("Отключиться от записи")) +
    "</button>"
  );
}
function ZapCnV() {
  const X = ZapX(),
    m = ZapMe(X.cl),
    b = m && m.bk.find(x => x.id === X.b);
  if (!b || b.st !== "b") return ZapGn();
  /* the hours agreed when it was booked, not the coach's setting of today; the last word is the server's answer (X.lt) */
  const cut = (X.lt || b).cut,
    late = X.lt || b.t0 - ZapNw() < cut * 3600,
    fee = X.lt ? !X.lt.inf : !(m.uu >= b.d);
  return (
    ZapHd(a("Отменить запись?")) +
    '<div class="paycard zapbig"><b>' +
    La(ZapPt(m.tz, b.t0).d) +
    '</b><b class="zaphm">' +
    ZapPt(m.tz, b.t0).h +
    "</b>" +
    (ZapMn(m.tz, b.t0) ? '<p class="muted">' + a("у вас") + " " + ZapMn(m.tz, b.t0) + "</p>" : "") +
    "</div>" +
    (late
      ? '<div class="zapwarn" role="alert"><b>⚠️ ' +
        a(fee ? "Спишется 1 занятие" : "Это поздняя отмена") +
        "</b><p>" +
        ZapF("До начала меньше {h} ч.", { h: cut }) +
        (fee ? " " + ZapF("После отмены останется: {n}.", { n: m.bal - 1 }) : "") +
        "</p></div>"
      : '<p class="note zapfree">✓ ' + a("Занятие не спишется.") + "</p>") +
    '<button class="btn wide danger" style="margin-top:14px" data-a="zapcango" data-x="' +
    (late ? 1 : 0) +
    '"' +
    ZapDs() +
    ">" +
    a(X.w ? "Отменяем…" : late && fee ? "Отменить и списать занятие" : "Отменить запись") +
    '</button><button class="btn primary wide" style="margin-top:8px" data-a="zapme" data-x="' +
    m.cl +
    '">' +
    a("Оставить запись") +
    "</button>"
  );
}
function ZapBuV() {
  const m = ZapMe(ZapX().cl);
  if (!m) return ZapGn();
  return (
    ZapHd(a("Выберите абонемент"), a("Тренер") + ": <b>" + y(m.coach) + "</b>") +
    (m.packs.length
      ? '<div class="stack" style="gap:8px">' +
        m.packs
          .map(
            p =>
              '<button class="bwrow" style="margin:0" data-a="zappk" data-x="' +
              y(p.id) +
              '"><span><b>' +
              y(p.n) +
              '</b><br><small class="muted">' +
              ZapPx(p) +
              '</small></span><span class="go">' +
              ZapPr(p.price) +
              " ›</span></button>",
          )
          .join("") +
        "</div>"
      : '<p class="gnote">' + a("Тренер ещё не добавил абонементы.") + "</p>")
  );
}
function ZapPaV() {
  const X = ZapX(),
    m = ZapMe(X.cl),
    p = m && m.packs.find(x => x.id === X.pk);
  if (!m) return ZapGn();
  if (!p) return ZapBuV();
  return (
    ZapHd(a("Оплата абонемента")) +
    '<div class="paycard"><div class="eyebrow">' +
    y(m.coach) +
    '</div><b class="zapbal">' +
    y(p.n) +
    '</b><p class="muted">' +
    ZapPx(p) +
    "</p><b>" +
    ZapPr(p.price) +
    "</b></div>" +
    ZapHw(m) +
    '<p class="note">' +
    a("Переведите деньги тренеру и отправьте заявку. Занятия появятся, когда тренер подтвердит оплату.") +
    '</p><button class="btn primary wide" style="margin-top:12px" data-a="zapsend"' +
    ZapDs() +
    ">" +
    a(X.w ? "Отправляем…" : "Отправить заявку") +
    "</button>"
  );
}

/* ---------- my bookings in the calendar: nothing is written into o.plans ---------- */
const ZapMy = d => (ZapOn() ? ZapS().me.flatMap(m => m.bk.filter(b => b.st === "b" && b.d === d).map(b => [m, b])) : []),
  ZapDt = d => (ZapMy(d).length ? '<i class="zapd" title="' + a("Запись") + '"></i>' : ""),
  ZapDy = d =>
    ZapMy(d)
      .sort((x, v) => x[1].t0 - v[1].t0)
      .map(
        ([m, b]) =>
          '<button class="bwrow zapcd" data-a="zapme" data-x="' +
          m.cl +
          '"><span class="bi">' +
          Rt.c_cal +
          "</span><span><b>" +
          ZapPt(m.tz, b.t0).h +
          " · " +
          a("Запись") +
          '</b><br><small class="muted">' +
          a("Тренер") +
          ": " +
          y(m.coach) +
          (ZapMn(m.tz, b.t0) ? " · " + a("у вас") + " " + ZapMn(m.tz, b.t0) : "") +
          '</small></span><span class="go">›</span></button>',
      )
      .join("");

/* ---------- the coach's link: ?startapp=book_<id>_<key> ---------- */
async function ZapCl(t) {
  const x = /^book_([A-Za-z0-9]{12})_([A-Za-z0-9]{4,24})$/.exec(String(t || "")),
    say = (h, p, again) =>
      H(
        ZapHd(h, p) +
          (again ? '<button class="btn primary wide" data-a="zapclaim" data-x="' + y(t) + '">' + a("Повторить") + "</button>" : "") +
          '<button class="btn wide" style="margin-top:8px" data-a="close">' +
          a("Понятно") +
          "</button>",
        "zaplk",
      );
  /* as in CoL: the consent sheet closed a moment ago must not come back by «Back» */
  fe = null;
  if (!x) return say(a("Не удалось открыть запись"), a("Ссылка повреждена. Попросите тренера отправить её ещё раз."));
  H('<p class="muted" style="text-align:center;margin:40px 0">' + a("Загружаем…") + "</p>", "zaplk");
  const r = await ZapQ("claim", { id: x[1], ck: x[2] });
  if (Jt !== "zaplk") {
    r.ok && ZapSy();
    return;
  }
  if (r.ok || (r.s === 409 && r.error === "linked")) {
    await ZapSy();
    const m = ZapMe(x[1]) || ZapS().me[0];
    if (!m) return say(a("Запись открыта"), a("Не удалось загрузить расписание. Проверьте связь."), 1);
    /* a consent sheet or a person who closed it: do not open over something else */
    if (Jt !== "zaplk") return;
    ((o.home = "me"), W(), (fe = null), A());
    (Object.assign(ZapX(), { co: 0, cl: m.cl, ln: 0 }), (o.confirm = null));
    ZapO("zapme");
    r.dup || tt(a("Запись к тренеру открыта"));
    return;
  }
  const h = a("Не удалось открыть запись");
  if (r.error === "own") return say(a("Это ссылка для клиента"), a("Отправьте её клиенту: запись откроется только у него."));
  if (r.error === "taken") return say(h, a("Эту ссылку уже открыл другой человек. Попросите тренера отправить новую."));
  if (r.s === 400 || r.s === 403) return say(h, a("Ссылка больше не действует. Попросите тренера отправить новую."));
  say(h, ZapEr(r), 1);
}
const ZapLk = c => Ye("book_" + c.bk.i + "_" + c.bk.k);

/* ---------- buttons ---------- */
let ZapTi = 0;
/* the question `id` goes away in `ms`; one timer, so the end of an earlier question does not remove this one */
const ZapAs = (id, ms) => {
  o.confirm = id;
  clearTimeout(ZapTi);
  ZapTi = setTimeout(() => {
    o.confirm === id && ((o.confirm = null), ZapR());
  }, ms);
};
const ZapTw = (id, f) => {
  /* the first tap asks, the second does */
  if (o.confirm === id) return ((o.confirm = null), f());
  (ZapAs(id, 4e3), k("light"), ZapR());
};
const ZapG = {
  zapopen() {
    if (!ZapGt()) return ZapNo();
    (Object.assign(ZapX(), { o: "", h: 0, hn: 0 }), k("light"), ZapO("zapco"), ZapSy());
  },
  zapold() {
    ((ZapX().h = !ZapX().h), k("light"), ZapR());
  },
  zapoldm() {
    const X = ZapX();
    ((X.hn = (X.hn || 50) + 50), k("light"), ZapR());
  },
  /* only the coach's list: charged lessons, balances and the client's own list stay */
  zapclr() {
    ZapTw("zapclr", () =>
      ZapDo(async () => {
        const r = await ZapAsk("clear", {}, S => S.co && S.co.clr && S.co.clr >= ZapTd(S.co.set.tz) && { clr: S.co.clr }),
          S = ZapS();
        /* shown at once, even when the next answer does not come */
        r.ok && S.co && r.clr && ((S.co.clr = r.clr), ZapSv());
        (ZapFi(r, a("Список очищен. Остатки занятий не изменились.")), r.sy || (await ZapSy()));
      }),
    );
  },
  zapb(id) {
    const X = ZapX();
    ((X.o = X.o === id ? "" : id), (o.confirm = null), k("light"), ZapR());
  },
  zapmk(t) {
    const [id, st] = String(t).split("|"),
      b = ((ZapS().co || {}).bk || []).find(x => x.id === id);
    if (!b || b.st === st) return;
    return ZapDo(async () => {
      const r = await ZapAsk("mark", { id, st }, S => {
        /* a forgiven late cancel becomes a free one */
        const x = ZapBi(S, id);
        return x && (x.st === st || (st === "f" && x.st === "c")) && { st: x.st };
      });
      (ZapFi(r, a(st === "f" ? "Занятие не списано" : "Отмечено")), r.sy || (await ZapSy()));
    });
  },
  zapcx(id) {
    ZapTw("zapcx" + id, () =>
      ZapDo(async () => {
        const r = await ZapAsk("cancel", { id }, S => (ZapBi(S, id) || {}).st === "x" && { st: "x" });
        (ZapFi(r, a("Запись отменена")), r.sy || (await ZapSy()));
      }),
    );
  },
  zaporder(t) {
    const [id, ok] = String(t).split("|"),
      go = () =>
        ZapDo(async () => {
          const r = await ZapAsk("order", { id, ok: +ok }, S => {
            const L = (S.co && S.co.ord) || [],
              x = L.find(y => y.id === id),
              w = +ok && x && x.st === "x" && L.find(y => y.cl === x.cl && y.st === "w");
            return w ? { rep: w } : x && x.st === (+ok ? "p" : "x") && { st: x.st };
          });
          /* the client has chosen another membership since: this order is closed, nothing was paid by it */
          if (r.rep && DvO(r.rep.pack))
            (k("warn"), tt(ZapF("Клиент выбрал другой абонемент: {n}", { n: r.rep.pack.n + " · " + ZapPr(r.rep.pack.price) }), 4200));
          else ZapFi(r, a(+ok ? "Оплата принята, абонемент обновлён" : "Клиент узнает, что оплата не получена"));
          r.sy || (await ZapSy());
        });
    return +ok ? go() : ZapTw("zapno" + id, go);
  },
  zapwho() {
    if (!ZapGt()) return ZapNo();
    (k("light"), ZapO("zapwho"));
  },
  zapnew(t) {
    if (!ZapGt()) return ZapNo();
    const k0 = ZapLn(t);
    if (!k0) return;
    Object.assign(ZapX(), { co: 1, cl: k0.i, pg: 0, d: "", cd: "", ct: "", t: 0, ts: [], sl: null, fr: Jt === "clcard" ? t : "" });
    (k("light"), ZapO("zapcal"), ZapLd());
  },
  /* «Открыть запись»: the client gets the same balance the coach sees now, once */
  zapinv(t) {
    if (!ZapGt()) return ZapNo();
    const S = ZapS();
    if (!ZapSu(S)) {
      (tt(a("Сначала укажите дни и часы")), G.zapset(), (ZapX().inv = t));
      return;
    }
    const c = CiMk(t, 1);
    if (!c) return;
    if (ZapL(c)) return G.zaplink(t);
    return ZapDo(async () => {
      const P = c.pay,
        pks = fa(),
        s = P && ZapEs(P, pks),
        r = await ZapQ(
          "invite",
          Object.assign(
            { ci: c.id, nm: ZapNn(c.n) },
            c.sh ? { tok: c.sh } : {},
            ga(Ve(t) || c.u || "") ? { un: ga(Ve(t) || c.u || "") } : {},
            P ? { init: { left: s ? P.left || 0 : 0, tot: s, until: P.until || null, pk: P.pk } } : {},
          ),
        );
      if (!r.ok || !ZapId(r.id)) return ZapFi(r.ok ? { s: 500 } : r);
      ((c.bk = { i: r.id, k: String(r.ck), t: r.to ? 1 : 0, o: [] }), (ZapNu[r.id] = Date.now()));
      an();
      await ZapSy();
      if (r.to) ZapFi(r, a("Запись открыта. Клиент получит сообщение от бота."));
      else G.zaplink(t);
    });
  },
  zaplink(t) {
    const c = Fe(t);
    if (!ZapL(c)) return;
    k("light");
    $e(ZapLk(c), (we() ? we() + ": " : "") + a("Откройте ссылку и выберите время тренировки."));
  },
  zapclose(t) {
    const c = Fe(t);
    ZapL(c) &&
      ZapTw("zapclose", () => {
        if (!ZapDr(c)) return tt(a("На телефоне нет места. Освободите память и повторите."));
        (ZapUl(c), an(), k("ok"), tt(a("Запись закрыта")), ZapR());
      });
  },
  zapset() {
    if (!ZapGt()) return ZapNo();
    ((o._zs = null), (ZapX().inv = ""), k("light"), ZapO("zapset"));
  },
  zapsw(t) {
    (ZapHv(), (o._zs.on = +t), k("light"), ZapSd());
  },
  zapwd(t) {
    ZapHv();
    const D = o._zs,
      d = +t;
    D.ds.includes(d)
      ? (D.ds = D.ds.filter(x => x !== d))
      : (D.ds.push(d), (D.wd[d] && D.wd[d].length) || (D.wd[d] = JSON.parse(JSON.stringify(D.iv))));
    (k("light"), ZapSd());
  },
  zapdf() {
    ZapHv();
    const D = o._zs;
    if (D.df) D.iv = JSON.parse(JSON.stringify(D.wd[D.ds.slice().sort()[0]] || D.iv));
    else D.ds.forEach(d => (D.wd[d] = JSON.parse(JSON.stringify(D.iv))));
    ((D.df = D.df ? 0 : 1), k("light"), ZapSd());
  },
  zapia(t) {
    ZapHv();
    const D = o._zs,
      p = t.split(":"),
      L = p[0] === "iv" ? D.iv : (D.wd[p[1]] = D.wd[p[1]] || []),
      e = L.length ? L[L.length - 1][1] : "09:00";
    (L.push([e, e < "20:00" ? "20:00" : "23:00"]), k("light"), ZapSd());
  },
  zapix(t) {
    ZapHv();
    const D = o._zs,
      p = t.split(":");
    ((p[0] === "iv" ? D.iv : D.wd[p[1]]).splice(+p[p.length - 1], 1), k("light"), ZapSd());
  },
  zapox(t) {
    (ZapHv(), o._zs.off.splice(+t, 1), k("light"), ZapSd());
  },
  zappa() {
    (ZapHv(), o._zs.pk.push({ id: "p" + Date.now().toString(36), n: "", s: 8, price: "", days: 30 }), k("light"), ZapSd());
  },
  zappx(t) {
    (ZapHv(), o._zs.pk.splice(+t, 1), k("light"), ZapSd());
  },
  zaptz() {
    (ZapHv(), (o._zs.tz = ZapPz()), k("light"), ZapSd());
  },
  async zapsave() {
    ZapHv();
    const D = o._zs,
      x = ZapBd(D),
      er = t => {
        const e = w("#zaperr");
        (e && ((e.textContent = t), e.scrollIntoView({ block: "center" })), k("warn"));
      };
    if (x.e) return er(x.e);
    if (ZapX().w) return;
    ((ZapX().w = 1), ZapSd());
    let r = await ZapAsk("set", { set: x.b }, S => S.co && ZapSm(S.co.set, x.b) && { set: S.co.set });
    /* the answer to the first tap was lost, the second one finds these very settings saved */
    r.error === "stale" && r.set && ZapSm(r.set, x.b) && (r = { s: 200, ok: 1, set: r.set });
    ZapX().w = 0;
    if (Jt !== "zapset" || o._zs !== D) {
      ZapFi(r, a("Настройки сохранены"));
      return void (r.sy || ZapSy());
    }
    if (!r.ok) {
      r.error === "stale" && r.set && (D.v = r.set.v);
      ZapHv();
      ZapSd();
      return er(
        r.error === "stale" ? a("Настройки уже меняли на другом телефоне. Нажмите «Сохранить» ещё раз, чтобы оставить эти.") : ZapEr(r),
      );
    }
    o._zs = null;
    r.sy || (await ZapSy());
    (k("ok"), tt(a("Настройки сохранены")));
    /* from «Открыть запись» of a client → back to that client */
    Jt === "zapset" && (ZapX().inv ? G.clcardh(ZapX().inv) : ZapO("zapco"));
  },
  /* choosing a time */
  zapcal() {
    (k("light"), ZapO("zapcal"), ZapLd());
  },
  zapbook() {
    const m = ZapMe(ZapX().cl);
    if (!m) return;
    Object.assign(ZapX(), { co: 0, pg: 0, d: "", t: 0, sl: null });
    (k("light"), ZapO("zapcal"), ZapLd());
  },
  zappg(t) {
    const X = ZapX();
    ((X.pg = Math.max(0, (X.pg || 0) + +t)), (X.d = ""), k("light"), ZapBr(), ZapLd());
  },
  zapre() {
    (k("light"), ZapLd());
  },
  zapday(d) {
    (Object.assign(ZapX(), { d, cd: "" }), k("light"), ZapBr(), w("#zapcd") && (w("#zapcd").value = w("#zapcd").defaultValue), ZapR());
  },
  zaptime(t) {
    if (ZapX().co) return ZapTg(+t);
    ((ZapX().t = +t), k("light"), ZapO("zapok"));
  },
  zapother() {
    const C = ZapCtx(),
      d = (w("#zapcd") || {}).value,
      h = (w("#zapct") || {}).value,
      t = C && d && h ? ZapUt(C.tz, d, h) : null;
    if (!t || t <= ZapNw()) return tt(a("Выберите время, которое ещё не прошло"));
    if (t > ZapNw() + 365 * 86400) return tt(a("Записать можно не дальше чем на год."), 3600);
    ZapTg(t, 1);
  },
  zapuns(t) {
    (ZapX().ts || []).includes(+t) && ZapTg(+t);
  },
  /* the coach writes the client down for all the chosen times: one request, one message to the client */
  zapgom() {
    const X = ZapX(),
      C = ZapCtx(),
      T = X.ts || [],
      cl = X.cl,
      fr = X.fr;
    if (!C || !C.co || !T.length || X.w) return;
    ZapBr();
    const own = () => ((ZapS().co || {}).bk || []).filter(b => b.cl === cl && b.st === "b" && T.includes(b.t0)).map(b => b.t0),
      was = own();
    return ZapDo(async () => {
      /* the server writes all of them in one step: a new one is there = the others were refused; what he had before says nothing */
      const r = await ZapAsk("books", { cl, ts: T }, () => {
        const L = own();
        return (
          (L.length === T.length || L.some(t => !was.includes(t))) && {
            done: L.map(t0 => ({ t0 })),
            bad: T.filter(t => !L.includes(t)).map(t0 => ({ t0 })),
          }
        );
      });
      r.sy || (await ZapSy());
      /* the sheet may be closed or opened for another client by now: only the result is told */
      const op = Jt === "zapcal" && X.co && X.ts === T;
      if (!r.ok) return ZapFi(r);
      const L = r.done || [],
        bad = r.bad || [];
      op && (X.ts = []);
      if (bad.length) {
        op && ZapLd();
        k("warn");
        return tt(
          (L.length ? a("Записано тренировок: ") + L.length + ". " : "") +
            a("Не записано, время занято или прошло: ") +
            bad.map(b => ZapWh(C.tz, b.t0)).join("; "),
          7e3,
        );
      }
      op && (fr ? G.clcardh(fr) : ZapO("zapco"));
      (k("ok"), tt(L.length > 1 ? a("Записано тренировок: ") + L.length : a("Запись есть: ") + ZapWh(C.tz, L[0].t0)));
    });
  },
  zapgo() {
    const X = ZapX(),
      C = ZapCtx();
    if (!C || C.co) return;
    /* what was chosen now: the next taps change X while the answer is on its way (25.12) */
    const t = X.t,
      cl = X.cl;
    return ZapDo(async () => {
      const r = await ZapAsk("book", { cl, t0: t }, S => {
        const b = ((ZapMe(cl) || {}).bk || []).find(x => x.t0 === t && x.st === "b");
        return b && { id: b.id, cut: b.cut, late: t - ZapNw() < b.cut * 3600 ? 1 : 0 };
      });
      r.sy || (await ZapSy());
      /* the sheet may be closed by now: the result is told anyway, only the screens do not change (25.12) */
      const op = Jt === "zapok" && X.t === t && X.cl === cl;
      if (!r.ok) {
        ZapFi(r);
        if (!op) return;
        ["taken", "slot", "past"].includes(r.error)
          ? (ZapO("zapcal"), ZapLd())
          : ["balance", "until", "closed", "ended"].includes(r.error) && ZapO("zapme");
        return;
      }
      let tx = a("Запись есть: ") + ZapWh(C.tz, t);
      /* the coach has changed the hours of a free cancel while the sheet was open: the booking has the new ones */
      if (r.cut !== undefined && r.cut !== C.cut)
        tx +=
          ". " +
          (r.late
            ? a("Отменить без списания уже нельзя")
            : ZapF("Отменить без списания можно до {t}.", { t: ZapWh(C.tz, t - r.cut * 3600) }));
      op && ZapO("zapme");
      (k("ok"), tt(tx, tx.length > 40 ? 5e3 : 2600));
    });
  },
  /* client */
  zapme(id) {
    const X = ZapX();
    ((X.co = 0), (X.cl = id || X.cl), (X.ln = 0), (o.confirm = null), k("light"), ZapO("zapme"), ZapSy());
  },
  zapcanc(id) {
    (Object.assign(ZapX(), { b: id, lt: 0 }), k("light"), ZapO("zapcan"));
  },
  zapcango(t) {
    const X = ZapX(),
      id = X.b;
    return ZapDo(async () => {
      const r = await ZapAsk("cancel", Object.assign({ id }, +t ? { late: 1 } : {}), S => {
        for (const m of S.me) {
          const b = m.bk.find(x => x.id === id);
          if (b)
            return ["c", "l"].includes(b.st)
              ? { st: b.st, inf: m.uu && b.d <= m.uu ? 1 : 0 }
              : /* the coach was first */ b.st !== "b" && { ok: 0, s: 409, error: "state" };
        }
      });
      if (r.error === "late") {
        /* the free time ended while the sheet was open: nothing has changed on the server, ask again with the warning */
        (X.b === id && (X.lt = { cut: +r.cut || 0, inf: r.inf ? 1 : 0 }), k("warn"));
        (Jt !== "zapcan" || X.b !== id) && tt(a("Не отменено: бесплатная отмена уже закончилась"), 5e3);
        return;
      }
      r.sy || (await ZapSy());
      const op = Jt === "zapcan" && X.b === id;
      ZapFi(r, a(r.st === "l" && !r.inf ? "Запись отменена, списано 1 занятие" : "Запись отменена, занятие не списано"));
      op && (r.ok || r.s) && ZapO("zapme");
    });
  },
  zapbuy(id) {
    (id && (ZapX().cl = id), k("light"), ZapO("zapbuy"));
  },
  zappk(id) {
    ((ZapX().pk = id), k("light"), ZapO("zappay"));
  },
  zapsend() {
    const X = ZapX(),
      cl = X.cl,
      pk = X.pk,
      m = ZapMe(cl),
      p = m && m.packs.find(x => x.id === pk);
    if (!p) return;
    return ZapDo(async () => {
      const r = await ZapAsk("buy", { cl, pack: pk }, () => {
        const w = ((ZapMe(cl) || {}).ord || []).find(x => x.st === "w" && x.pack.id === pk);
        return w && { ord: w };
      });
      r.sy || (await ZapSy());
      const op = Jt === "zappay" && X.cl === cl && X.pk === pk;
      if (!r.ok) {
        ZapFi(r);
        op && r.error === "pack" && ZapO("zapbuy");
        return;
      }
      const n = (r.ord && r.ord.pack) || p;
      op && ZapO("zapme");
      ZapFi(
        r,
        n.price !== p.price || n.s !== p.s || n.days !== p.days
          ? a("Тренер изменил условия. Проверьте заявку.")
          : a("Заявка отправлена. Ждём подтверждения тренера."),
      );
    });
  },
  zapcopy(id) {
    const m = ZapMe(id),
      bad = () => {
        /* no clipboard: the text is selected, the person copies it */
        const e = w("#zaphwt");
        (e && getSelection().selectAllChildren(e), tt(a("Выделено, скопируйте")));
      };
    if (!m) return;
    k("light");
    try {
      navigator.clipboard.writeText(m.how).then(() => tt(a("Скопировано")), bad);
    } catch {
      bad();
    }
  },
  zapleave(id) {
    const X = ZapX();
    /* a new question: the number of the earlier one may be old, the server counts again */
    o.confirm === "zapleave" || (X.ln = 0);
    ZapTw("zapleave", () =>
      ZapDo(async () => {
        const r = await ZapAsk("leave", Object.assign({ cl: id }, X.ln ? { late: 1 } : {}), () => !ZapMe(id) && {});
        /* another coach may be open by now: his question and his number of lessons are his own (25.12) */
        const op = Jt === "zapme" && X.cl === id;
        if (r.error === "late") {
          if (!op) return (k("warn"), tt(a("Вы не отключились: за позднюю отмену спишется занятие"), 5e3));
          ((X.ln = +r.n || 1), (X.li = r.inf ? 1 : 0), ZapAs("zapleave", 8e3), k("warn"));
          return;
        }
        X.cl === id && (X.ln = 0);
        r.ok && ((ZapS().me = ZapS().me.filter(x => x.cl !== id)), ZapSv());
        r.sy || (await ZapSy());
        if (r.ok && Jt === "zapme" && X.cl === id) W();
        (A(), ZapFi(r, a("Вы отключились от записи")));
      }),
    );
  },
  zapclaim(t) {
    ZapCl(t);
  },
};
document.addEventListener("change", e => {
  if (e.target.id !== "zapod" || !o._zs) return;
  const d = e.target.value;
  ZapHv();
  /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= mt() && !o._zs.off.includes(d) && (o._zs.off.push(d), o._zs.off.sort());
  ZapSd();
});
/* from core/start.js after the data is loaded: one question at the start; then every 2 min (30 s while a booking sheet is open) only for those who use booking, for the others every 15 min */
function ZapGo() {
  const f = m => {
    if (document.hidden) return;
    const S = ZapS(),
      us = S.me.length || (S.co && S.co.cl.length) || ZapQg().length,
      t = Date.now() - ZapT1;
    t > (/^zap/.test(Jt || "") ? 28e3 : m && us ? 8e3 : us ? 115e3 : 9e5) && ZapSy();
  };
  setTimeout(ZapSy, 1200);
  setInterval(f, 3e4);
  document.addEventListener("visibilitychange", () => f(1));
  addEventListener("online", () => setTimeout(ZapSy, 500));
}
