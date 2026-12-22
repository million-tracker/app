const LbNm = m => {
  const b = LbBase(m),
    K = LBN[b];
  return K
    ? LT(K) + (/%/.test(m.l.un || "") && /^(neutrophils|lymphocytes|monocytes|eosinophils|basophils|ig|nrbc)$/.test(b) ? " %" : "")
    : m.n;
};
const LbGr = m => {
  const K = LBN[LbBase(m)];
  return K ? K[3] : 6;
};
function LbTr(m) {
  const p = m.p;
  if (p.length < 2) return "";
  const x = p[p.length - 2].v,
    z = p[p.length - 1].v,
    d = (z - x) / Math.abs(x || 1);
  return d > 0.03 ? "↑" : d < -0.03 ? "↓" : "→";
}
function LbBar(v, lo, hi, big, m) {
  if (lo == null && hi == null) return "";
  let L = lo,
    Hh = hi;
  L == null && (L = 0);
  Hh == null && (Hh = L * 2 || 1);
  const sp = Hh - L || 1,
    mn = lo == null ? 0 : L - sp * 0.8,
    mx = Hh + sp * 0.8,
    pc = x => Math.max(2, Math.min(98, ((x - mn) / (mx - mn)) * 100)),
    s = LbWs(m, v, lo, hi);
  return (
    '<span class="lbbar' +
    (big ? " lbbig2" : "") +
    '" aria-hidden="true"><i style="left:' +
    pc(L) +
    "%;width:" +
    (pc(Hh) - pc(L)) +
    '%"></i><b class="lb' +
    LbCls(s) +
    '" style="left:' +
    pc(v) +
    '%"></b></span>'
  );
}
function LbAdv(M) {
  const D = LbAdvD(M),
    X = Object.values(D);
  if (!X.length) return "";
  const It = [];
  for (const x of X) {
    const F = LbFlags(x).sort((p, q) => q[0] - p[0]),
      pr = Math.max(x.st === 1 || x.st === -1 ? 2 : 0, ...F.map(f => f[0]));
    pr && It.push({ x, F, pr });
  }
  It.sort((p, q) => q.pr - p.pr || q.x.n - p.x.n);
  const nh = X.filter(x => x.st === 1).length,
    nl = X.filter(x => x.st === -1).length,
    nw = X.filter(x => LbWs(x.m, x.v, x.lo, x.hi) === 0.5).length,
    no = X.filter(x => x.st === 0).length - nw,
    ld = X.reduce((d, x) => (x.d > d ? x.d : d), "");
  let h =
    '<section class="lbsum"><div class="lbsumh"><span>' +
    LT(LBU2.last) +
    "</span><span>" +
    LbDL(ld, 1) +
    " " +
    ld.slice(0, 4) +
    " · " +
    X.length +
    " " +
    LT(LBU2.mk) +
    '</span></div><div class="lbsumn' +
    (nw ? " lbs4" : "") +
    '"><div><b class="lbhi">' +
    nh +
    "</b><span>" +
    LT(LBU2.hi) +
    '</span></div><div><b class="lblo">' +
    nl +
    "</b><span>" +
    LT(LBU2.lo) +
    "</span></div>" +
    (nw ? '<div><b class="lbwn">' + nw + "</b><span>" + LT(LBU2.wn) + "</span></div>" : "") +
    '<div><b class="lbok">' +
    no +
    "</b><span>" +
    LT(LBU2.ok) +
    '</span></div></div><div class="lbsumb" aria-hidden="true">' +
    (nh ? '<i class="lbhi" style="flex:' + nh + '"></i>' : "") +
    (nl ? '<i class="lblo" style="flex:' + nl + '"></i>' : "") +
    (nw ? '<i class="lbwn" style="flex:' + nw + '"></i>' : "") +
    (no ? '<i class="lbok" style="flex:' + no + '"></i>' : "") +
    "</div></section>";
  for (const { x, F } of It.filter(i => i.pr === 3).slice(0, 2))
    h +=
      '<button class="lburg" data-a="lbm" data-x="' +
      y(x.k) +
      '"><span class="lburgi" aria-hidden="true">!</span><span><b>' +
      LT(LBU2.urg) +
      "</b><small>" +
      y(LT(F[0][1])) +
      "</small><em>" +
      LT(LBU2.more) +
      "</em></span></button>";
  if (It.length) {
    const sh = o.lbadv ? It : It.slice(0, 4);
    h += '<div class="lbsech"><b>' + LT(LBU2.out) + "</b><span>" + LT(LBU2.imp) + "</span></div>";
    for (const { x } of sh) {
      const P = x.P,
        m = x.m,
        tr = LbTr(m),
        cl = LbCls(LbWs(m, x.v, x.lo, x.hi)),
        K = LBN[x.b];
      h +=
        '<button class="lboc" data-a="lbm" data-x="' +
        y(x.k) +
        '"><span class="lboch"><span class="lbocn"><b>' +
        y(LbNm(m)) +
        "</b><small>" +
        y(K ? LT(LBG[K[3]]) : m.n) +
        '</small></span><span class="lbocv">' +
        (tr ? '<i class="lb' + cl + '">' + tr + "</i>" : "") +
        '<b class="lb' +
        cl +
        '">' +
        LbF(P.v) +
        "</b><small>" +
        y(m.u) +
        "</small></span></span>" +
        LbBar(P.v, P.lo, P.hi, 0, m) +
        '<span class="lbocf"><span>' +
        (LbRef(P.lo, P.hi, "") ? LT(LBU2.nrm) + " " + y(LbRef(P.lo, P.hi, "")) : "") +
        "</span><span>" +
        (x.n > 1 ? LbRep(LT(LBU2.of), x.n, x.N) : LbDL(x.d, 1) + " " + x.d.slice(0, 4)) +
        "</span></span></button>";
    }
    It.length > 4 &&
      (h += '<button class="lbmore" data-a="lbadv">' + (o.lbadv ? LT(LBU2.less) : LT(LBU2.all) + " " + It.length) + "</button>");
  }
  const C = LbCombos(D);
  if (C.length) {
    const cs0 = o.lbcm ? C : C.slice(0, 2);
    h +=
      '<section class="lbcmb"><div class="lbcmbh"><b>' +
      LT(LBU2.cm) +
      "</b><span>" +
      C.length +
      "</span></div>" +
      cs0.map(c => '<p class="lbac">' + y(LT(LBXT[c][0])) + "</p>").join("") +
      (C.length > 2
        ? '<button class="link lbcmm" data-a="lbcm">' + (o.lbcm ? LT(LBU2.less) : LT(LBU2.cmm) + " " + (C.length - 2) + " ›") + "</button>"
        : "") +
      "</section>";
  }
  return h;
}
function LbInfo(m, M) {
  const b = LbBase(m),
    K = LBK[b],
    D = LbAdvD(M),
    x = D[b] && D[b].k === m.k ? D[b] : null,
    st = LbSt(m.l.v, m.l.lo, m.l.hi),
    F = x ? LbFlags(x).sort((p, q) => q[0] - p[0]) : [],
    C0 = LbCombos(D),
    C = C0.filter(c => (C0.by[c] || []).includes(b)),
    cv = z => C.some(c => ((LBXT[c][2] || {})[b] || "").includes(z)),
    s2 = [];
  st === 1 || st === -1 ? cv("s") || s2.push(LbStTx({ b, st })) : st === 0 && s2.push(LT(LBAU.okm));
  for (const f of F) s2.push(LT(f[1]));
  for (const c of C) s2.push(LT(LBXT[c][0]));
  K && K.t && !cv("t") && s2.push(LT(K.t));
  const st2 = LbDd(s2);
  let h = "";
  st2.length &&
    (h +=
      '<section class="lbinf"><b>' +
      LT(LBU2.todo) +
      "</b>" +
      st2.map((t, i) => '<div class="lbstep"><span>' + (i + 1) + "</span><p>" + y(t) + "</p></div>").join("") +
      "</section>");
  K &&
    (h +=
      '<details class="lbinf lbwhat" open><summary>' +
      LT(LBU2.what) +
      "</summary><p>" +
      y(LT(K.w)) +
      "</p>" +
      (K.hi && st !== 1 ? '<p class="lbiw"><b class="lbhi">↑ ' + LT(LBST.hi) + ":</b> " + y(LT(K.hi)) + "</p>" : "") +
      (K.lo && st !== -1 ? '<p class="lbiw"><b class="lblo">↓ ' + LT(LBST.lo) + ":</b> " + y(LT(K.lo)) + "</p>" : "") +
      (K.s ? "<small>" + LT(LBAU.src) + ": " + y(K.s) + "</small>" : "") +
      "</details>");
  return h;
}
function LbSys(M) {
  const G = LBG.map(() => []);
  for (const m of M.values()) G[LbGr(m)].push(m);
  let h = "";
  G.forEach((L, gi) => {
    if (!L.length) return;
    L.sort((p, q) => String(LbNm(p)).localeCompare(String(LbNm(q))));
    const bad = L.filter(m => {
      const s = LbSt(m.l.v, m.l.lo, m.l.hi);
      return s === 1 || s === -1;
    }).length;
    h +=
      '<div class="lbgrp"><div class="lbgrph"><b>' +
      LT(LBG[gi]) +
      '</b><span class="' +
      (bad ? "lbhi" : "lbok") +
      '">' +
      (bad ? LbRep(LT(LBU2.oos), bad) : LT(LBU2.allok)) +
      "</span></div>";
    for (const m of L) {
      const P = LbPD(m, m.l),
        s = LbWs(m, P.v, P.lo, P.hi);
      h +=
        '<button class="lbrw" data-a="lbm" data-x="' +
        y(m.k) +
        '"><i class="lb' +
        LbCls(s) +
        '" aria-hidden="true"></i><span>' +
        y(LbNm(m)) +
        '</span><b class="lb' +
        LbCls(s) +
        '">' +
        LbF(P.v) +
        "</b><small>" +
        y(m.u) +
        "</small></button>";
    }
    h += "</div>";
  });
  return h;
}
function LbStd(S, M) {
  let h = "";
  const op = o.lbop === void 0 ? S[0] && S[0].id : o.lbop;
  for (const s of S) {
    const R = [];
    (s.it || []).forEach((it, j) => {
      const v = LbX(it[2]);
      if (v == null) return;
      const m = M.get(LbKey(it, M)),
        pp = m && m.p.find(x => x.sid === s.id && x.j === j);
      pp && R.push([m, LbPD(m, pp)]);
    });
    const nh = R.filter(([m, p]) => {
        const z = LbSt(p.v, p.lo, p.hi);
        return z === 1 || z === -1;
      }).length,
      nw = R.filter(([m, p]) => LbWs(m, p.v, p.lo, p.hi) === 0.5).length,
      isO = op === s.id,
      dt = new Date(s.d + "T12:00:00");
    let mon = "";
    try {
      mon = new Intl.DateTimeFormat(Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU", { month: "short" })
        .format(dt)
        .replace(/\.$/, "");
    } catch {}
    h +=
      '<div class="lbst' +
      (isO ? " on" : "") +
      '"><button class="lbsth" data-a="lbop" data-x="' +
      y(s.id) +
      '" aria-expanded="' +
      isO +
      '"><span class="lbstd"><b>' +
      s.d.slice(8, 10) +
      "</b><small>" +
      y(mon) +
      '</small></span><span class="lbstn"><b>' +
      (s.lab ? y(s.lab) + " · " : "") +
      s.d.slice(0, 4) +
      "</b><small>" +
      R.length +
      " " +
      LT(LBU2.mk) +
      (s.by === "c" ? " · " + a("от клиента") : s.by === "t" ? " · " + a("добавили вы") : "") +
      '</small></span><span class="lbstb">' +
      (nh ? '<i class="lbhi">' + nh + "</i>" : "") +
      (nw ? '<i class="lbwn">' + nw + "</i>" : "") +
      (R.length - nh - nw ? '<i class="lbok">' + (R.length - nh - nw) + "</i>" : "") +
      "</span></button>";
    if (isO) {
      for (const [m, P] of R) {
        const z = LbWs(m, P.v, P.lo, P.hi);
        h +=
          '<button class="lbrw" data-a="lbm" data-x="' +
          y(m.k) +
          '"><i class="lb' +
          LbCls(z) +
          '" aria-hidden="true"></i><span>' +
          y(LbNm(m)) +
          '</span><b class="lb' +
          LbCls(z) +
          '">' +
          LbF(P.v) +
          "</b><small>" +
          y(m.u) +
          "</small></button>";
      }
      s.ed && (h += '<div class="lbstf"><button class="link" data-a="lbed" data-x="' + y(s.id) + '">' + LT(LBU2.ed) + "</button></div>");
    }
    h += "</div>";
  }
  return h;
}
function LbBase(m) {
  return m.C ? m.k : String(m.k).split("|")[0];
}
function LbAdvD(M) {
  const D = {},
    Ls = [...M.values()];
  if (!Ls.length) return D;
  const nd = Ls.reduce((x, m) => (m.l.d > x ? m.l.d : x), ""),
    lim = new Date(new Date(nd + "T12:00:00").getTime() - 365 * 864e5).toISOString().slice(0, 10);
  for (const m of Ls) {
    if (m.l.d < lim) continue;
    const b = LbBase(m),
      pc = /%/.test(m.l.un || "");
    if (D[b] && pc) continue;
    if (D[b] && !D[b].pc && !pc) continue;
    const l = m.l,
      st = LbSt(l.v, l.lo, l.hi),
      P = LbPD(m, l);
    D[b] = {
      k: m.k,
      b,
      m,
      st,
      v: l.v,
      un: l.un || "",
      hi: l.hi,
      lo: l.lo,
      d: l.d,
      pc,
      P,
      n: m.p.filter(p => LbSt(p.v, p.lo, p.hi) === st && st).length,
      N: m.p.length,
    };
  }
  return D;
}
function LbFlags(x) {
  const r = [],
    v = x.v,
    u = x.un,
    b = x.b,
    f = (p, t) => r.push([p, t]);
  if (b === "hematocrit") {
    const h = v < 1.5 ? v * 100 : v;
    h >= 54 &&
      f(3, [
        "Гематокрит 54 % и выше — порог, при котором Эндокринное общество считает сгущение крови опасным. Обсудите с врачом в ближайшее время и не снижайте его сами (донорство «для себя», аспирин).",
        "Гематокрит 54 % і вище — поріг, за якого Ендокринне товариство вважає згущення крові небезпечним. Обговоріть з лікарем найближчим часом і не знижуйте його самі (донорство «для себе», аспірин).",
        "Haematocrit of 54% or more is the level the Endocrine Society treats as dangerous thickening. See a doctor soon and don’t lower it yourself (self-donation, aspirin).",
      ]);
  }
  if (b === "hba1c" && /%|pct/.test(u) && x.st !== 1) {
    v >= 6.5
      ? f(2, [
          "HbA1c 6,5 % и выше — уровень диабета по ADA, если подтвердится повторно. Обсудите с врачом.",
          "HbA1c 6,5 % і вище — рівень діабету за ADA, якщо підтвердиться повторно. Обговоріть з лікарем.",
          "HbA1c of 6.5% or more is the ADA diabetes level if confirmed on repeat. Discuss with your doctor.",
        ])
      : v >= 5.7 &&
        f(1, [
          "HbA1c 5,7–6,4 % — преддиабет по ADA: питание, движение и контроль через 6–12 месяцев.",
          "HbA1c 5,7–6,4 % — переддіабет за ADA: харчування, рух і контроль через 6–12 місяців.",
          "HbA1c 5.7–6.4% is prediabetes by ADA: diet, activity and a recheck in 6–12 months.",
        ]);
  }
  if (b === "ferritin" && x.st !== 1 && !/mmol|umol|nmol/.test(u)) {
    v < 35
      ? x.st === 0 &&
        f(2, [
          "Для тренирующихся ферритин ниже 35 нг/мл считают истощением запаса железа, даже если бланк пишет «норма».",
          "Для тих, хто тренується, феритин нижче 35 нг/мл вважають виснаженням запасу заліза, навіть якщо бланк пише «норма».",
          "For athletes ferritin below 35 ng/mL counts as depleted iron stores, even if the sheet says normal.",
        ])
      : v < 50 &&
        f(1, [
          "35–50 нг/мл у спортсменов — запас железа на исходе. Следите за питанием и пересдайте через 3 месяца.",
          "35–50 нг/мл у спортсменів — запас заліза на межі. Стежте за харчуванням і перездайте через 3 місяці.",
          "35–50 ng/mL in athletes means iron stores are running low. Watch your diet and retest in 3 months.",
        ]);
  }
  if (b === "alt" && x.hi && v > 5 * x.hi)
    f(3, [
      "АЛТ выше 5 норм — к врачу без промедления.",
      "АЛТ вище 5 норм — до лікаря без зволікання.",
      "ALT above 5× the limit — see a doctor without delay.",
    ]);
  if (b === "amylase" && x.hi && v > 3 * x.hi)
    f(3, [
      "Амилаза выше 3 норм — при боли в животе срочно к врачу.",
      "Амілаза вище 3 норм — при болю в животі терміново до лікаря.",
      "Amylase above 3× the limit — with belly pain seek urgent care.",
    ]);
  if (b === "ldl") {
    v >= 4.9
      ? f(3, [
          "ЛПНП 4,9 ммоль/л и выше — это сразу высокий риск по ESC/EAS, нужен врач. Бывает наследственным.",
          "ЛПНЩ 4,9 ммоль/л і вище — це одразу високий ризик за ESC/EAS, потрібен лікар. Буває спадковим.",
          "LDL of 4.9 mmol/L or more is high risk on its own under ESC/EAS — see a doctor. It can be inherited.",
        ])
      : v > 3 &&
        x.st !== 1 &&
        f(1, [
          "Выше цели ESC/EAS для низкого риска (3,0 ммоль/л), хотя бланк пишет «норма».",
          "Вище цілі ESC/EAS для низького ризику (3,0 ммоль/л), хоча бланк пише «норма».",
          "Above the ESC/EAS low-risk goal (3.0 mmol/L) even though the sheet says normal.",
        ]);
  }
  if (b === "glucose" && x.st !== 1) {
    v >= 7
      ? f(2, [
          "Натощак 7,0 ммоль/л и выше — порог диабета (ADA), если подтвердится повторно. Обсудите с врачом.",
          "Натще 7,0 ммоль/л і вище — поріг діабету (ADA), якщо підтвердиться повторно. Обговоріть з лікарем.",
          "Fasting 7.0 mmol/L or more is the diabetes threshold (ADA) if confirmed. See a doctor.",
        ])
      : v >= 5.6 &&
        f(2, [
          "Натощак 5,6–6,9 ммоль/л — преддиабет (ADA). Сдайте HbA1c.",
          "Натще 5,6–6,9 ммоль/л — переддіабет (ADA). Здайте HbA1c.",
          "Fasting 5.6–6.9 mmol/L is prediabetes (ADA). Test HbA1c.",
        ]);
  }
  if (b === "crp" && /mg\/l/.test(u)) {
    v > 10
      ? f(2, [
          "СРБ выше 10 мг/л — признак острого воспаления; результат не используют для оценки риска сердца. Повторите через 2 недели вне болезни.",
          "СРБ вище 10 мг/л — ознака гострого запалення; результат не використовують для оцінки ризику серця. Повторіть через 2 тижні поза хворобою.",
          "CRP above 10 mg/L signals acute inflammation and isn’t used for heart risk. Repeat 2 weeks after any illness.",
        ])
      : v > 3 &&
        f(1, [
          "СРБ 3–10 мг/л вне болезни по AHA/CDC — повышенный риск для сердца и сосудов. Повторите через 2 недели вне болезни.",
          "СРБ 3–10 мг/л поза хворобою за AHA/CDC — підвищений ризик для серця й судин. Повторіть через 2 тижні поза хворобою.",
          "CRP of 3–10 mg/L outside illness means raised cardiovascular risk (AHA/CDC). Repeat 2 weeks after any illness.",
        ]);
  }
  if (b === "triglycerides" && /mmol/.test(u) && v > 10)
    f(3, [
      "Триглицериды выше 10 ммоль/л — риск панкреатита, срочно к врачу.",
      "Тригліцериди вище 10 ммоль/л — ризик панкреатиту, терміново до лікаря.",
      "Triglycerides above 10 mmol/L risk pancreatitis — urgent care.",
    ]);
  if (b === "psa_total" && v > 4 && x.st !== 1)
    f(2, [
      "ПСА выше 4 нг/мл — повод показаться урологу.",
      "ПСА вище 4 нг/мл — привід звернутися до уролога.",
      "PSA above 4 ng/mL — see a urologist.",
    ]);
  return r;
}
function LbCombos(D) {
  const H = k => D[k] && D[k].st === 1,
    L = k => D[k] && D[k].st === -1,
    X = k => !D[k],
    r = [],
    B = (r.by = {}),
    p = (k, ...d) => {
      r.push(k);
      B[k] = d.filter(Boolean);
    },
    h = k => H(k) && k,
    l = k => L(k) && k,
    AA = H("alt") || H("ast"),
    HH = H("hemoglobin") || H("hematocrit");
  AA && (H("ggt") ? p("liv", h("alt"), h("ast"), "ggt") : X("ggt") ? p("nog", h("alt"), h("ast")) : p("mus", h("alt"), h("ast")));
  HH && (H("total_protein") || H("urea")) && p("dry", h("hemoglobin"), h("hematocrit"), h("total_protein"), h("urea"));
  HH && (L("hdl") || H("ldl")) && p("and", h("hemoglobin"), h("hematocrit"), l("hdl"), h("ldl"));
  L("hemoglobin") && (L("mcv") || L("ferritin")) && p("fe", "hemoglobin", l("mcv"), l("ferritin"));
  L("hemoglobin") && (H("mcv") || H("homocysteine")) && p("b12", "hemoglobin", h("mcv"), h("homocysteine"));
  H("ferritin") && H("crp") && p("inf", "ferritin", "crp");
  H("ferritin") && H("alt") && !H("crp") && p("fel", "ferritin", !H("ggt") && "alt");
  H("creatinine") && (H("urea") ? p("kid", "creatinine", "urea") : p("crm", "creatinine"));
  H("tsh") && (H("cholesterol_total") || H("ldl") || H("prolactin")) && p("thy", "tsh", h("cholesterol_total"), h("ldl"), h("prolactin"));
  H("triglycerides") && (H("glucose") || L("hdl")) && p("met", "triglycerides", h("glucose"), l("hdl"));
  L("testosterone_total") && H("prolactin") && p("prl", "testosterone_total", "prolactin");
  return r;
}
function LbDd(a) {
  const S = new Set(),
    N = p =>
      p
        .toLowerCase()
        .replace(/[\s.;!?]+$/, "")
        .replace(/\s+/g, " ")
        .trim();
  return a
    .flatMap(t => String(t || "").split("\n"))
    .map(t => {
      const P = String(t || "").split(/([.;!?])\s+/),
        q = [];
      for (let i = 0; i < P.length; i += 2) {
        const p = P[i] + (P[i + 1] || ""),
          k = N(p);
        k && !S.has(k) && (S.add(k), q.push(p));
      }
      const r = q.join(" ").replace(/;$/, ".");
      return r && r[0].toUpperCase() + r.slice(1);
    })
    .filter(Boolean);
}
const LBAU = {
  t: ["Разбор анализов", "Розбір аналізів", "Results review"],
  sum: [
    "По последним результатам: вне нормы — %1, в норме — %2.",
    "За останніми результатами: поза нормою — %1, у нормі — %2.",
    "Latest results: %1 out of range, %2 in range.",
  ],
  ok: [
    "Все последние показатели в пределах нормы лаборатории.",
    "Усі останні показники в межах норми лабораторії.",
    "All latest results are within the lab’s range.",
  ],
  cmb: ["Сочетания", "Поєднання", "Combinations"],
  all: ["Показать всё", "Показати все", "Show all"],
  less: ["Свернуть", "Згорнути", "Show less"],
  pers: ["вне нормы в %1 из %2 анализов", "поза нормою в %1 з %2 аналізів", "out of range in %1 of %2 tests"],
  foot: [
    "Разбор — подсказка по правилам справочника Million с источниками, а не диагноз. Решения принимает врач.",
    "Розбір — підказка за правилами довідника Million з джерелами, а не діагноз. Рішення ухвалює лікар.",
    "This review is a hint based on Million’s sourced rules, not a diagnosis. Decisions are your doctor’s.",
  ],
  what: ["Что это", "Що це", "What it is"],
  att: ["На что обратить внимание", "На що звернути увагу", "What to watch"],
  tip: ["Как сдавать", "Як здавати", "How to test"],
  src: ["Источник", "Джерело", "Source"],
  gen: [
    "Вне нормы лаборатории. Повторите анализ и обсудите результат с врачом.",
    "Поза нормою лабораторії. Повторіть аналіз і обговоріть результат з лікарем.",
    "Outside the lab’s range. Repeat the test and discuss it with a doctor.",
  ],
  okm: ["В пределах нормы лаборатории.", "У межах норми лабораторії.", "Within the lab’s range."],
};
const LbRep = (t, ...v) => v.reduce((s, x, i) => s.replace("%" + (i + 1), x), t);
function LbStTx(x) {
  const K = LBK[x.b];
  return x.st === 1 ? LT(K && K.hi) || LT(LBAU.gen) : x.st === -1 ? LT(K && K.lo) || LT(LBAU.gen) : "";
}
