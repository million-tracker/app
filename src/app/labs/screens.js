function LbCard(m, p, sub) {
  const s = LbWs(m, p.v, p.lo, p.hi);
  return (
    '<button class="lbc" data-a="lbm" data-x="' +
    y(m.k) +
    '"><span class="lbcn"><b>' +
    y(LbNm(m)) +
    "</b>" +
    (s != null ? '<small class="lbs lb' + LbCls(s) + '">' + LbStT(s) + "</small>" : "") +
    (sub ? '<small class="lbsub">' + sub + "</small>" : "") +
    '</span><span class="lbcv"><b>' +
    LbF(p.v) +
    "</b><small>" +
    y(m.u) +
    "</small></span>" +
    LbInd(s) +
    "</button>"
  );
}
function LbV() {
  const who = o.lwho || "";
  LbLd ||
    LbL()
      .then(() => A())
      .catch(() => {
        const t = Date.now();
        t - (o._lbe || 0) > 6e4 && ((o._lbe = t), tt(a("Не удалось загрузить данные")));
      });
  who &&
    !CLbLd &&
    CLbL()
      .then(() => A())
      .catch(() => {});
  who && yn(who) && !Pe[who.toLowerCase()] && ((Pe[who.toLowerCase()] = { snap: null, ts: 0 }), Hs(who, !0).then(() => A()));
  const S = LbS(who).sort((x, z) => (x.d < z.d ? 1 : x.d > z.d ? -1 : 0)),
    M = LbM(S),
    sec = LbSec();
  let h =
    (who ? Ci(who, a("Анализы")) : cs()) +
    '<div class="lbhd">' +
    (who ? "<span></span>" : "<b>" + a("Анализы") + "</b>") +
    '<button class="lbaddp" data-a="lbadd">＋ ' +
    LT(LBU2.add) +
    "</button></div>";
  if (who && !yn(who))
    h += '<p class="muted lbnote">' + a("Клиент ещё не открыл вам доступ: видны только результаты, которые вы добавили сами.") + "</p>";
  else if (who)
    h += '<p class="muted lbnote">' + a("Доступ тренеру открыт: видны анализы клиента и результаты, которые вы добавили сами.") + "</p>";
  if (!S.length)
    return (
      h +
      '<div class="gcard lbempty"><span class="gt">' +
      LbIc +
      " " +
      a(who ? "Анализов клиента пока нет" : "Ваши анализы в одном месте") +
      '</span><p class="gnote">' +
      a(
        "Добавьте фото бланка, скриншот из приложения лаборатории или PDF — Million распознает показатели, дату и нормы и построит график по каждому показателю.",
      ) +
      "</p></div>" +
      LbDis()
    );
  h += LbQI() + '<div id="lbbody">' + LbBody(S, M, sec) + "</div>";
  !who &&
    LB &&
    !LB._demo &&
    LB.length &&
    (h +=
      '<button class="btn danger wide lbclr" data-a="lbclr">' +
      (o.confirm === "lbclr" ? a("Точно удалить все анализы? Это нельзя отменить") : "🗑 " + a("Удалить все анализы")) +
      "</button>");
  return h + LbDis();
}
function LbBody(S, M, sec) {
  const q = String(o.lbsq || "").trim();
  if (q) return LbQR(M, q);
  const L = [...M.values()],
    st = m => LbSt(m.l.v, m.l.lo, m.l.hi),
    F = { all: () => 1, ok: m => st(m) === 0, bad: m => st(m) === 1 || st(m) === -1, nr: m => st(m) == null },
    nb = L.filter(F.bad).length;
  let h =
    LbAdv(M) +
    '<div class="lbchips" role="tablist">' +
    [
      ["st", LT(LBU3.st)],
      ["all", LT(LBU3.all)],
      ["ok", LT(LBU3.ok)],
      ["bad", LT(LBU3.bad) + (nb ? " <i>" + nb + "</i>" : "")],
      ["nr", LT(LBU3.nr)],
    ]
      .map(
        ([k, t]) =>
          '<button data-a="lbsec" data-x="' +
          k +
          '" role="tab" aria-pressed="' +
          (sec === k) +
          '"' +
          (k === "bad" && nb ? ' class="lbchb"' : "") +
          ">" +
          t +
          "</button>",
      )
      .join("") +
    "</div>";
  if (sec === "st") return h + LbStL(S, M);
  const R = L.filter(F[sec]);
  if (!R.length) return h + '<p class="muted lbqn">' + LT(LBU3.none) + "</p>";
  const Gp = new Map();
  for (const m of R) {
    const g = m.l.d + "\u0001" + (m.l.lab || "");
    Gp.has(g) || Gp.set(g, []);
    Gp.get(g).push(m);
  }
  for (const g of [...Gp.keys()].sort((x, z) => (x < z ? 1 : x > z ? -1 : 0))) {
    const [d, lab] = g.split("\u0001"),
      G0 = Gp.get(g).sort((x, z) => String(LbNm(x)).localeCompare(String(LbNm(z))));
    h += '<div class="lbgh"><b>' + LbDL(d) + "</b>" + (lab ? "<span>" + y(lab) + "</span>" : "") + "</div>";
    for (const m of G0) {
      const P = LbPD(m, m.l),
        rf = LbRef(P.lo, P.hi, "");
      h += LbCard(m, P, rf ? LT(LBU2.nrm) + " " + y(rf) : LT(LBU3.nonr));
    }
  }
  return h;
}
function LbSec() {
  return ["st", "all", "ok", "bad", "nr"].includes(o.lsec) ? o.lsec : "st";
}
function LbStL(S, M) {
  let h = "",
    yr = "";
  for (const s of S) {
    const R = LbBR(s, M),
      n = R.filter(r => r.m).length,
      nh = R.filter(r => r.s === 1 || r.s === -1).length,
      nw = R.filter(r => r.s === 0.5).length,
      no = R.filter(r => r.s === 0).length;
    s.d.slice(0, 4) !== yr && ((yr = s.d.slice(0, 4)), (h += '<div class="lbyh">' + yr + "</div>"));
    let mon = "";
    try {
      mon = new Intl.DateTimeFormat(Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU", { month: "short" })
        .format(new Date(s.d + "T12:00:00"))
        .replace(/\.$/, "");
    } catch {}
    h +=
      '<button class="lbsl" data-a="lbbl" data-x="' +
      y(s.id) +
      '"><span class="lbstd"><b>' +
      s.d.slice(8, 10) +
      "</b><small>" +
      y(mon) +
      '</small></span><span class="lbstn"><b>' +
      (s.lab ? y(s.lab) : LT(LBU3.an)) +
      "</b><small>" +
      R.length +
      " " +
      LT(LBU2.mk) +
      (s.by === "c" ? " · " + a("от клиента") : s.by === "t" ? " · " + a("добавили вы") : "") +
      '</small></span><span class="lbstb">' +
      (nh ? '<i class="lbhi">' + nh + "</i>" : "") +
      (nw ? '<i class="lbwn">' + nw + "</i>" : "") +
      (no ? '<i class="lbok">' + no + "</i>" : "") +
      '</span><span class="lbslc" aria-hidden="true">›</span></button>';
  }
  return h;
}
function LbBR(s, M) {
  const R = [];
  (s.it || []).forEach((it, j) => {
    if (!it || !String(it[0] ?? "").trim()) return;
    const v = LbX(it[2]);
    let m = null,
      pp = null;
    if (v != null) {
      m = M.get(LbKey(it, M));
      pp = m && m.p.find(x => (x.sid === s.id && x.j === j) || (x.dup || []).includes(s.id + "~" + j));
    }
    const st = pp ? LbWs(m, pp.v, pp.lo, pp.hi) : null;
    R.push({ it, j, m, pp, s: st });
  });
  return R;
}
function LbBl(id) {
  const who = o.lwho || "",
    S = LbS(who),
    s = S.find(x => x.id === id),
    bk = '<button class="lbbk" data-a="lbback">‹ ' + LT(["Назад", "Назад", "Back"]) + "</button>";
  if (!s) return bk + '<p class="muted">' + a("Показатель удалён.") + "</p>";
  const M = LbM(S),
    R = LbBR(s, M),
    nh = R.filter(r => r.s === 1 || r.s === -1).length;
  let h =
    bk +
    '<h3 class="lbmt">' +
    LT(LBU3.an) +
    " · " +
    LbDL(s.d) +
    '</h3><p class="lbmsub">' +
    (s.lab ? y(s.lab) + " · " : "") +
    R.length +
    " " +
    LT(LBU2.mk) +
    (nh ? ' · <b class="lbhi">' + LbRep(LT(LBU2.oos), nh) + "</b>" : "") +
    (s.by === "c" ? " · " + a("от клиента") : s.by === "t" ? " · " + a("добавили вы") : "") +
    '</p><div class="lbbl">';
  for (const r of R) {
    const it = r.it,
      P = r.pp,
      rf = P ? LbRef(P.olo, P.ohi, "") : LbRef(LbX(it[4]), LbX(it[5]), ""),
      u = P ? P.ou : it[3] || "",
      cl = LbCls(r.s),
      tag = r.m ? 'button class="lbbr" data-a="lbm" data-x="' + y(r.m.k) + '"' : 'div class="lbbr lbbrx"';
    h +=
      "<" +
      tag +
      '><span class="lbbrn"><b>' +
      y(r.m ? LbNm(r.m) : it[0]) +
      "</b>" +
      (r.m && LbNm(r.m) !== it[0] ? "<small>«" + y(it[0]) + "»</small>" : "") +
      "<small>" +
      (rf ? LT(LBU2.nrm) + " " + y(rf) + (u ? " " + y(u) : "") : LT(LBU3.nonr)) +
      '</small></span><span class="lbbrv"><b class="lb' +
      cl +
      '">' +
      y(P ? LbF(P.ov) : String(it[2] ?? "")) +
      "</b><small>" +
      y(u) +
      "</small>" +
      (r.s != null ? '<small class="lbs lb' + cl + '">' + LbStT(r.s) + "</small>" : "") +
      "</span>" +
      (r.m ? LbInd(r.s) : "") +
      "</" +
      (r.m ? "button" : "div") +
      ">";
  }
  h += "</div>";
  s.ed && (h += '<button class="btn wide lbble" data-a="lbed" data-x="' + y(s.id) + '">' + LT(LBU2.ed) + "</button>");
  return h + LbDis();
}
const LbQN = x =>
  String(x || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[іїы]/g, "и")
    .replace(/[єэ]/g, "е")
    .replace(/ґ/g, "г")
    .replace(/[ьъʼ’'`]/g, "")
    .replace(/[^a-zа-я0-9%]+/g, " ")
    .trim();
function LbQI() {
  const q = o.lbsq || "";
  return (
    '<div class="lbqw' +
    (q ? " on" : "") +
    '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="lbq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="' +
    a("Поиск показателя") +
    '" value="' +
    y(q) +
    '"><button class="lbqx" data-a="lbqx" aria-label="' +
    a("Очистить") +
    '">✕</button></div>'
  );
}
function LbQR(M, q) {
  const T = LbQN(q).split(" ").filter(Boolean),
    L = [...M.values()]
      .filter(m => {
        const b = LbBase(m),
          K = LBN[b],
          t = LbQN([LbNm(m), m.n, m.k, b, ...(K ? K.slice(0, 3) : []), ...m.p.map(p => LbS0(p) || "")].join(" "));
        return T.every(w => t.includes(w));
      })
      .sort((x, z) => String(LbNm(x)).localeCompare(String(LbNm(z))));
  let h = '<p class="muted lbqn">' + (L.length ? a("Найдено") + ": " + L.length : a("Ничего не найдено")) + "</p>";
  for (const m of L) h += LbCard(m, LbPD(m, m.l), LbDL(m.l.d) + (m.p.length > 1 ? " · " + m.p.length + " " + a("рез.") : ""));
  return h;
}
function LbS0(p) {
  const S = LbS(o.lwho || ""),
    s = S.find(x => x.id === p.sid),
    it = s && s.it && s.it[p.j];
  return it && it[0];
}
function LbQU() {
  const b = w("#lbbody");
  if (!b) return;
  const who = o.lwho || "",
    S = LbS(who).sort((x, z) => (x.d < z.d ? 1 : x.d > z.d ? -1 : 0)),
    M = LbM(S),
    sec = LbSec();
  b.innerHTML = LbBody(S, M, sec);
  const x = w(".lbqw");
  x && x.classList.toggle("on", !!String(o.lbsq || "").trim());
}
let LbQt = 0;
document.addEventListener("input", t => {
  const e = t.target;
  if (!e || e.id !== "lbq") return;
  o.lbsq = e.value;
  clearTimeout(LbQt);
  LbQt = setTimeout(LbQU, 120);
});
document.addEventListener("keydown", t => {
  t.target && t.target.id === "lbq" && t.key === "Enter" && (t.preventDefault(), t.target.blur());
});
function LbDis() {
  return (
    '<p class="muted lbdis">' +
    a("Результаты анализов — не диагноз. Расшифровку и решения даёт врач. Нормы взяты из бланка лаборатории.") +
    "</p>"
  );
}
const LT = x => (x ? x[Q === "uk" ? 1 : Q === "en" ? 2 : 0] || x[0] : "");
