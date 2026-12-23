function LbCh(P, m) {
  const n = P.length,
    cw = 86,
    Wd = Math.max(330, 52 + n * cw),
    Ht = 250,
    pt = 26,
    pb = 44,
    ph = Ht - pt - pb,
    L = P[n - 1],
    lo = L.lo,
    hi = L.hi;
  let vs = P.map(p => p.v);
  lo != null && vs.push(lo);
  hi != null && vs.push(hi);
  let mn = Math.min(...vs),
    mx = Math.max(...vs);
  mn === mx && ((mn -= 1), (mx += 1));
  const pd = (mx - mn) * 0.16;
  ((mn -= pd), (mx += pd));
  const Y0 = v => pt + ((mx - v) / (mx - mn)) * ph,
    X = i => (n === 1 ? Wd / 2 : 40 + (i * (Wd - 80)) / (n - 1)),
    yb = pt + ph,
    ZL = [];
  let g = "";
  if (hi != null) {
    const yh = Y0(hi);
    g +=
      '<rect x="0" y="' +
      pt +
      '" width="' +
      Wd +
      '" height="' +
      Math.max(0, yh - pt) +
      '" class="lbah"/><line x1="0" x2="' +
      Wd +
      '" y1="' +
      yh +
      '" y2="' +
      yh +
      '" class="lbdl"/>';
    yh - pt > 16 && ZL.push([LT(LBST.hi), "lbtl lbth", pt, yh]);
  }
  if (lo != null) {
    const yl = Y0(lo);
    g +=
      '<rect x="0" y="' +
      yl +
      '" width="' +
      Wd +
      '" height="' +
      Math.max(0, yb - yl) +
      '" class="lbal"/><line x1="0" x2="' +
      Wd +
      '" y1="' +
      yl +
      '" y2="' +
      yl +
      '" class="lbdl"/>';
    yb - yl > 16 && ZL.push([LT(LBST.lo), "lbtl lbtlo", yl, yb]);
  }
  if (lo != null || hi != null) {
    const a1 = hi != null ? Y0(hi) : pt,
      b1 = lo != null ? Y0(lo) : yb;
    b1 - a1 > 16 && ZL.push([a("Норма"), "lbtl", a1, b1]);
  }
  {
    const B = P.map((p, i) => {
        const x = X(i),
          yy = Y0(p.v),
          w = Math.max(34, LbF(p.v).length * 8.6 + 16),
          ty = yy - pt > 30 ? yy - 30 : yy + 8;
        return [x - w / 2 - 4, Math.min(ty, yy - 5) - 5, x + w / 2 + 4, Math.max(ty + 22, yy + 5) + 5];
      }),
      hit = (x0, y0, x1, y1) => B.some(b => x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]);
    for (const [t, c, z0, z1] of ZL) {
      const tw = t.length * 7.4 + 4,
        mid = (z0 + z1) / 2,
        ys = [mid, z0 + 10, z1 - 6, (z0 + mid) / 2, (mid + z1) / 2].filter(v => v - 11 >= z0 - 1 && v + 4 <= z1 + 1);
      let pick = null;
      for (const yy of ys) {
        for (const [ax, an] of [
          [Wd - 6, "end"],
          [6, "start"],
          [Wd / 2, "middle"],
        ]) {
          const x0 = an === "end" ? ax - tw : an === "start" ? ax : ax - tw / 2;
          if (!hit(x0, yy - 12, x0 + tw, yy + 4)) {
            pick = [ax, an, yy];
            break;
          }
        }
        if (pick) break;
      }
      pick && (g += '<text x="' + pick[0] + '" y="' + (pick[2] + 4) + '" class="' + c + '" text-anchor="' + pick[1] + '">' + t + "</text>");
    }
  }
  for (let i = 0; i < n; i++) g += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + pt + '" y2="' + yb + '" class="lbgl"/>';
  g += '<polyline class="lbpl" points="' + P.map((p, i) => X(i).toFixed(1) + "," + Y0(p.v).toFixed(1)).join(" ") + '"/>';
  P.forEach((p, i) => {
    const x = X(i),
      yy = Y0(p.v),
      t = LbF(p.v),
      w = Math.max(34, t.length * 8.6 + 16),
      s = LbWs(m, p.v, p.lo, p.hi),
      up = yy - pt > 30,
      ty = up ? yy - 30 : yy + 8;
    g +=
      '<circle cx="' +
      x +
      '" cy="' +
      yy +
      '" r="4" class="lbpt lb' +
      LbCls(s) +
      '"/><rect x="' +
      (x - w / 2) +
      '" y="' +
      ty +
      '" width="' +
      w +
      '" height="22" rx="7" class="lbpill lb' +
      LbCls(s) +
      (i === n - 1 ? " lblast" : "") +
      '"/><text x="' +
      x +
      '" y="' +
      (ty + 15.5) +
      '" text-anchor="middle" class="lbpv lb' +
      LbCls(s) +
      '">' +
      t +
      "</text>";
    const d = p.d;
    g +=
      '<text x="' +
      x +
      '" y="' +
      (yb + 17) +
      '" text-anchor="middle" class="lbxl' +
      (i === n - 1 ? " lbxb" : "") +
      '">' +
      y(LbDL(d, 1)) +
      '</text><text x="' +
      x +
      '" y="' +
      (yb + 33) +
      '" text-anchor="middle" class="lbxl' +
      (i === n - 1 ? " lbxb" : "") +
      '">' +
      d.slice(0, 4) +
      "</text>";
  });
  return (
    '<div class="lbchw"><svg class="lbch" width="' + Wd + '" height="' + Ht + '" viewBox="0 0 ' + Wd + " " + Ht + '">' + g + "</svg></div>"
  );
}
function LbMV(k) {
  const M = LbM(LbS(o.lwho || "")),
    m = M.get(k);
  if (!m)
    return '<p class="muted">' + a("Показатель удалён.") + '</p><button class="btn wide" data-a="close">' + a("Закрыть") + "</button>";
  const P = m.p.map(x => LbPD(m, x)),
    l = P[P.length - 1],
    s = LbWs(m, l.v, l.lo, l.hi),
    rf = LbRef(l.lo, l.hi, m.u),
    U = m.C ? [...new Set([m.C[0], ...m.us, ...Object.keys(m.C[1])])] : [];
  let h =
    '<button class="lbbk" data-a="lbback">‹ ' +
    LT(["Назад", "Назад", "Back"]) +
    "</button>" +
    '<h3 class="lbmt">' +
    y(LbNm(m)) +
    "</h3>" +
    (LbNm(m) !== m.n ? '<p class="lbmsub">' + LT(LBU2.sh) + ": «" + y(m.n) + "»</p>" : "") +
    '<div class="lbval"><div class="lbbig"><b class="lb' +
    LbCls(s) +
    '">' +
    LbF(l.v) +
    "</b><span>" +
    y(m.u) +
    "</span>" +
    (s === 1 && l.hi > 0 && l.v / l.hi >= 1.5
      ? '<em class="lbx lbhi">' + LbRep(LT(LBU2.x), LbF(Math.round((l.v / l.hi) * 10) / 10)) + "</em>"
      : s != null
        ? '<em class="lbx lb' + LbCls(s) + '">' + LbStT(s) + "</em>"
        : "") +
    '</div><p class="lbmeta">' +
    LbDL(l.d) +
    (l.lab ? " · " + y(l.lab) : "") +
    (LbRef(l.lo, l.hi, "") ? " · " + LT(LBU2.nrm) + " " + y(LbRef(l.lo, l.hi, "")) : "") +
    "</p>" +
    LbBar(l.v, l.lo, l.hi, 1, m) +
    "</div>" +
    (U.length > 1
      ? '<div class="hseg lbus" style="grid-template-columns:repeat(' +
        Math.min(U.length, 3) +
        ',1fr)">' +
        U.map(
          u =>
            '<button data-a="lbu" data-x="' + y(m.k + "~" + u) + '" aria-pressed="' + (u === m.du) + '"><b>' + y(LbUL(u)) + "</b></button>",
        ).join("") +
        "</div>"
      : "") +
    LbCh(P, m);
  rf &&
    (h +=
      '<div class="lbref"><span>' +
      a("Норма") +
      " " +
      (l.lab ? y(l.lab) : a("с бланка")) +
      " · " +
      LbDL(l.d, 1) +
      " " +
      l.d.slice(0, 4) +
      "</span><b>" +
      y(rf) +
      "</b></div>");
  {
    const R = m.p.filter(x => x.lo != null || x.hi != null),
      R0 = R[R.length - 1],
      df = (u, v) => (u == null && v == null ? !1 : u == null || v == null ? !0 : Math.abs(u - v) > Math.max(Math.abs(v), 1e-9) * 0.02);
    R0 &&
      R.some(x => df(x.lo, R0.lo) || df(x.hi, R0.hi)) &&
      (h +=
        '<p class="lbnn">' +
        a("Нормы разных анализов отличаются. Зоны на графике — по последнему анализу") +
        (l.lab ? " (" + y(l.lab) + ")" : "") +
        a(", статус каждого результата — по норме его бланка.") +
        "</p>");
  }
  h += LbInfo(m, M);
  h += '<div class="lbhist"><div class="lbhh">' + a("Все результаты") + "</div>";
  for (const p of P.slice().reverse()) {
    const st = LbWs(m, p.v, p.lo, p.hi),
      dk = [p.sid + "~" + p.j, ...((m.p.find(q => q.sid === p.sid && q.j === p.j) || {}).dup || [])].join("|"),
      cf = o.confirm === "lbdel:" + dk;
    h +=
      '<div class="lbrow"><span>' +
      LbDL(p.d) +
      (p.lab || LbRef(p.lo, p.hi, "")
        ? '<small class="lbo">' +
          (p.lab ? y(p.lab) : "") +
          (p.lab && LbRef(p.lo, p.hi, "") ? " · " : "") +
          (LbRef(p.lo, p.hi, "") ? a("норма") + " " + y(LbRef(p.lo, p.hi, "")) : "") +
          "</small>"
        : "") +
      (m.C && p.un !== m.du
        ? '<small class="lbo">' + a("на бланке") + ": " + LbF(p.ov) + " " + (LBUL[p.un] ? LbUL(p.un) : y(p.ou)) + "</small>"
        : "") +
      "</span><b>" +
      LbF(p.v) +
      " " +
      y(m.u) +
      "</b>" +
      (st != null ? '<small class="lbs lb' + LbCls(st) + '">' + LbStT(st) + "</small>" : "<small></small>") +
      (p.ed
        ? '<button class="lbx' +
          (cf ? " lbxc" : "") +
          '" data-a="lbdel" data-x="' +
          y(dk) +
          '" aria-label="' +
          a("Удалить") +
          '">' +
          (cf ? a("Удалить?") : "✕") +
          "</button>"
        : "<i></i>") +
      "</div>";
  }
  return h + "</div>" + LbDis() + '<button class="btn wide" data-a="close" style="margin-top:6px">' + a("Закрыть") + "</button>";
}
function LbAV() {
  return (
    '<button class="lbbk" data-a="close">‹ ' +
    LT(["Назад", "Назад", "Back"]) +
    "</button>" +
    "<h3>" +
    a("Добавить анализы") +
    '</h3><p class="muted" style="margin:6px 0 14px">' +
    a(
      "Сфотографируйте бланк, добавьте скриншот из приложения лаборатории или PDF. Million распознает показатели, дату и нормы — перед сохранением вы всё проверите.",
    ) +
    '</p><button class="btn primary wide" data-a="lbpick">📎 ' +
    a("Фото, скриншот или PDF") +
    '</button><input type="file" id="lbf" accept="image/*,application/pdf,.pdf,application/json,.json" multiple hidden><button class="btn wide" data-a="lbman" style="margin-top:10px">✍️ ' +
    a("Ввести вручную") +
    '</button><p class="lbst" id="lbst"></p><p class="muted lbdis">' +
    a("Фото не сохраняется: сервер только читает цифры. ФИО и дату рождения с бланка Million не берёт.") +
    "</p>"
  );
}
function LbEc() {
  const e = o.lbe;
  if (!e) return;
  const d = w("#lbd");
  d && (e.d = d.value);
  const lb0 = w("#lbl");
  lb0 && (e.lab = lb0.value);
  document.querySelectorAll("#sheetBody [data-lbf]").forEach(x => {
    const i = +x.dataset.lbi,
      f = +x.dataset.lbf,
      r = e.it[i];
    r && (r[f] = x.value);
  });
}
function LbEV() {
  const e = o.lbe;
  if (!e) return "";
  const qn = !e.id && o.lbq && o.lbqn > 1,
    qm = qn && o.lbq.length;
  let h =
    "<h3>" +
    a(e.id ? "Изменить анализы" : "Проверьте результаты") +
    "</h3>" +
    (qn
      ? '<p class="lbqn">' +
        a("Анализ") +
        " " +
        o.lbqi +
        " " +
        a("из") +
        " " +
        o.lbqn +
        " · " +
        LbDL(e.d) +
        (e.lab ? " · " + y(e.lab) : "") +
        "</p>"
      : "") +
    '<div class="lbeb"><span>' +
    e.it.length +
    " " +
    a("показ.") +
    '</span><span class="lbebb">' +
    (qm ? '<button class="btn" data-a="lbsaveall">' + a("Сохранить все") + " (" + (o.lbq.length + 1) + ")</button>" : "") +
    '<button class="btn primary" data-a="lbsave">' +
    a(qm ? "Далее →" : "Сохранить") +
    "</button></span></div>";
  e.src &&
    (h +=
      '<p class="muted" style="margin:6px 0 10px">' +
      a("Million распознал показателей: ") +
      e.it.length +
      ". " +
      a("Сверьте их с бланком и исправьте, если нужно.") +
      "</p>");
  e.nd && (h += '<p class="lbwarn">' + a("Дату анализа на бланке не нашли — укажите её.") + "</p>");
  h +=
    '<label class="flabel" for="lbd">' +
    a("Дата анализа") +
    '</label><input class="field" type="date" id="lbd" value="' +
    y(e.d || "") +
    '" max="' +
    mt() +
    '"><label class="flabel" for="lbl" style="margin-top:10px;display:block">' +
    a("Лаборатория") +
    '</label><input class="field" id="lbl" maxlength="40" value="' +
    y(e.lab || "") +
    '" placeholder="' +
    a("Например, Синэво") +
    '">';
  e.it.forEach((r, i) => {
    h +=
      '<div class="lbr"><div class="lbr1"><input class="field" data-lbi="' +
      i +
      '" data-lbf="0" value="' +
      y(r[0] ?? "") +
      '" placeholder="' +
      a("Показатель") +
      '" maxlength="80"><button class="lbx" data-a="lbrd" data-x="' +
      i +
      '" aria-label="' +
      a("Удалить") +
      '">✕</button></div><div class="lbr2"><label><span>' +
      a("Результат") +
      '</span><input class="field" inputmode="decimal" data-lbi="' +
      i +
      '" data-lbf="2" value="' +
      y(LbFe(r[2])) +
      '"></label><label><span>' +
      a("Ед.") +
      '</span><input class="field" data-lbi="' +
      i +
      '" data-lbf="3" value="' +
      y(r[3] ?? "") +
      '" maxlength="20"></label><label><span>' +
      a("Норма от") +
      '</span><input class="field" inputmode="decimal" data-lbi="' +
      i +
      '" data-lbf="4" value="' +
      y(LbFe(r[4])) +
      '"></label><label><span>' +
      a("до") +
      '</span><input class="field" inputmode="decimal" data-lbi="' +
      i +
      '" data-lbf="5" value="' +
      y(LbFe(r[5])) +
      '"></label></div>' +
      (r[6] ? '<p class="lbnf">' + a("Нормы нет на бланке — взята из анализа") + " " + y(r[6]) + "</p>" : "") +
      "</div>";
  });
  h +=
    '<div class="lbrar"><button class="btn lbrab" data-a="lbra">＋ ' +
    a("Показатель") +
    '</button></div><button class="btn primary wide" data-a="lbsave" style="margin-top:28px">' +
    a(qm ? "Сохранить и дальше →" : "Сохранить") +
    "</button>";
  e.id &&
    (h +=
      '<button class="btn danger wide" data-a="lbsdel" style="margin-top:10px">' +
      a(o.confirm === "lbsdel" ? "Точно удалить исследование?" : "Удалить исследование") +
      "</button>");
  return h;
}
function LbSv(w) {
  const who = w != null ? w : o.lwho || "";
  if (who) {
    if (!CLbLd) {
      CLbL()
        .then(() => A())
        .catch(() => zs0());
      return;
    }
    CLB = CLB || {};
    nt.set("clab", JSON.stringify(CLB));
  } else {
    if (!LbLd) {
      LbL()
        .then(() => A())
        .catch(() => zs0());
      return;
    }
    nt.set("labs", JSON.stringify(LB || []));
    setTimeout(() => {
      try {
        Es(!0);
      } catch {}
    }, 800);
  }
}
function LbArr(w) {
  const who = w != null ? w : o.lwho || "";
  if (who) {
    CLB = CLB || {};
    const lc = who.toLowerCase();
    return CLB[lc] || (CLB[lc] = []);
  }
  LB && LB._demo && (LB = []);
  return LB || (LB = []);
}
function LbSnap() {
  return (LB && !LB._demo ? LB : [])
    .slice()
    .sort((x, z) => (x.d < z.d ? 1 : -1))
    .slice(0, 12)
    .map(s => {
      const x = [
        s.d,
        (s.it || [])
          .slice(0, 80)
          .map(r => [Y(r[0], 80), r[1] || "", +r[2], Y(r[3], 20), r[4] == null ? null : +r[4], r[5] == null ? null : +r[5]]),
      ];
      s.lab && x.push(Y(s.lab, 40));
      return x;
    });
}
function LbMsg(t) {
  const e = w("#lbst");
  e && (e.textContent = t);
}
async function LbImg(f) {
  const u = URL.createObjectURL(f),
    m = new Image();
  m.src = u;
  await m.decode();
  const W0 = m.naturalWidth,
    H0 = m.naturalHeight,
    T = [];
  if (H0 > W0 * 1.6) {
    const th = Math.round(W0 * 1.3),
      st = Math.round(th * 0.85);
    for (let y = 0; y < H0; y += st) {
      let h = Math.min(th, H0 - y);
      H0 - (y + st) < th * 0.3 && (h = H0 - y);
      T.push([y, h]);
      if (y + h >= H0) break;
    }
  } else T.push([0, H0]);
  const out = [];
  for (const [y0, h0] of T) {
    let r = "";
    for (const [x, qq] of [
      [2000, 0.85],
      [1700, 0.8],
      [1400, 0.75],
    ]) {
      const c = Math.min(1, x / Math.max(W0, h0)),
        v = document.createElement("canvas");
      ((v.width = Math.round(W0 * c)), (v.height = Math.round(h0 * c)));
      const cx = v.getContext("2d");
      ((cx.fillStyle = "#fff"),
        cx.fillRect(0, 0, v.width, v.height),
        cx.drawImage(m, 0, y0, W0, h0, 0, 0, v.width, v.height),
        (r = v.toDataURL("image/jpeg", qq)));
      v.width = v.height = 0;
      if (r.length < 1900 * 1024) break;
    }
    out.push(r);
  }
  return (URL.revokeObjectURL(u), out);
}
const LbLK = x =>
  String(x || "")
    .toLowerCase()
    .replace(/[іиыїйy]/g, "i")
    .replace(/[еэє]/g, "e")
    .replace(/[^a-zа-яё]/g, "")
    .replace(
      /[а-яё]/g,
      c =>
        ({
          а: "a",
          б: "b",
          в: "v",
          г: "g",
          ґ: "g",
          д: "d",
          ж: "zh",
          з: "z",
          к: "k",
          л: "l",
          м: "m",
          н: "n",
          о: "o",
          п: "p",
          р: "r",
          с: "s",
          т: "t",
          у: "u",
          ф: "f",
          х: "h",
          ц: "c",
          ч: "ch",
          ш: "sh",
          щ: "sch",
          ю: "yu",
          я: "ya",
          ё: "e",
          ь: "",
          ъ: "",
        })[c] ?? "",
    )
    .replace(/ck|c/g, "k")
    .replace(/(.)\1+/g, "$1");
async function LbPj() {
  if (window.pdfjsLib) return window.pdfjsLib;
  await new Promise((res, rej) => {
    const s = document.createElement("script");
    ((s.src = LbPJ + "pdf.min.js"), (s.onload = res), (s.onerror = rej), document.head.appendChild(s));
  });
  return ((window.pdfjsLib.GlobalWorkerOptions.workerSrc = LbPJ + "pdf.worker.min.js"), window.pdfjsLib);
}
function LbTx(tc) {
  const L = [];
  for (const it of tc.items || []) {
    if (!it.str || !it.str.trim()) continue;
    const x = it.transform[4],
      y = it.transform[5];
    let l = L.find(l => Math.abs(l.y - y) < 3);
    l || ((l = { y, a: [] }), L.push(l));
    l.a.push([x, it.str, it.width || 0]);
  }
  L.sort((p, q) => q.y - p.y);
  for (const l of L) l.a.sort((p, q) => p[0] - q[0]);
  const J = a => {
      let s = "",
        e = null;
      for (const [x, t, w] of a) {
        s += e == null ? t : (x - e > 8 ? " | " : x - e > 1.5 ? " " : "") + t;
        e = x + w;
      }
      return s.replace(/\s+/g, " ").trim();
    },
    NUM = /^[<>≤≥]?\s*\d+([.,]\d+)?$/,
    dy = L.slice(1)
      .map((l, i) => L[i].y - l.y)
      .filter(d => d > 0)
      .sort((p, q) => p - q),
    ls = dy[dy.length >> 1] || 12,
    out = [];
  // value item of a result row: a bare number with a name to the left of it (09.12)
  const VI = (l, lim) => l.a.findIndex((q, j) => j > 0 && q[0] < lim && NUM.test(q[1].trim()) && l.a[0][0] < q[0] - 40);
  // two reference columns (Esculab: children/women on the left, men/adults on the right) were read line by line across both columns,
  // so the AI could not tell which interval belongs to which group: each column of a result row is now sent as its own «REF:» line (09.12)
  const CJ = a =>
    a
      .map(q => q[1].trim())
      .filter(Boolean)
      .reduce((s, t) => (s ? s + (/[\d)]$/.test(s) && /^[^<>≤≥–\-.,]/.test(t) && (/^\D/.test(t) || /:/.test(t)) ? "; " : " ") + t : t), "")
      .replace(/\s+/g, " ");
  for (let i = 0; i < L.length;) {
    const l = L[i],
      vi = VI(l, 1e9);
    if (vi < 0) {
      out.push(J(l.a));
      i++;
      continue;
    }
    const vx = l.a[vi][0],
      nm = [l.a.slice(0, vi)],
      R = l.a.slice(vi + 2).map(q => [...q, 0]);
    let k = i + 1;
    for (; k < L.length; k++) {
      const m = L[k];
      if (
        L[k - 1].y - m.y > ls * 2.2 ||
        m.a.some(q => q[0] < vx - 5 && q[0] + q[2] > vx - 5) ||
        VI(m, R.length ? R[0][0] - 5 : 1e9) >= 0 ||
        (m.a[0][0] < vx - 5 && k - i > 2)
      )
        break;
      const nl = [];
      for (const q of m.a) q[0] < vx - 5 ? nl.push(q) : R.push([...q, k - i]);
      nl.length && nm.push(nl);
    }
    let row = nm.map(J).join(" ") + " | " + l.a[vi][1].trim() + (l.a[vi + 1] ? " | " + l.a[vi + 1][1].trim() : "");
    if (R.length) {
      const c1 = Math.min(...R.map(q => q[0])),
        c2s = R.filter(q => q[0] > c1 + 60).map(q => q[0]),
        c2 = c2s.length ? Math.min(...c2s) : 0,
        two = c2 && R.filter(q => Math.abs(q[0] - c2) < 6).length >= 2;
      row += two ? "\nREF: " + CJ(R.filter(q => q[0] < c2 - 10)) + "\nREF: " + CJ(R.filter(q => q[0] >= c2 - 10)) : "\nREF: " + CJ(R);
    }
    out.push(row);
    i = k;
  }
  const D = out.join("\n").match(/\b(\d{2})\.(\d{2})\.(\d{4})\b/g) || [],
    Ag = (d, m, y) => {
      const r = D.map(t => t.split(".")).find(t => t[2] !== y || t[1] !== m || t[0] !== d),
        z = r ? new Date(+r[2], r[1] - 1, +r[0]) : new Date();
      let a = z.getFullYear() - y;
      (z.getMonth() + 1 < +m || (z.getMonth() + 1 == +m && z.getDate() < +d)) && a--;
      return a > 0 && a < 120 ? a : null;
    };
  // the patient's name and birth date never leave the phone: «Пацієнт: •», birth date → age (sex and age stay for the reference interval) (09.12)
  return out
    .map(t =>
      t.replace(
        /(дн|д\.н\.?|дата народження|дата рождения|д\.р\.?|dob|date of birth)\s*:?\s*(\d{2})\.(\d{2})\.(\d{4})/gi,
        (s, w, d, m, y) => {
          const a = Ag(d, m, y);
          return a ? "Вік: " + a : "";
        },
      ),
    )
    .filter(
      t => t && (!/^(клієнт|клиент|пацієнт|пациент|піб|фио|patient|name)\s*:/i.test(t) || /(стать|пол:|sex|вік|возраст|age)/i.test(t)),
    )
    .map(t =>
      /^(клієнт|клиент|пацієнт|пациент|піб|фио|patient|name)\s*:/i.test(t)
        ? t.replace(/^([^:]+:).*?(?=(?:\s*\|)?\s*(?:вік|возраст|стать|пол|sex|gender|age)\s*:|\s*$)/i, "$1 •")
        : t,
    )
    .join("\n")
    .slice(0, 16e3);
}
async function LbPdf(f, cb, only) {
  const lib = await LbPj(),
    doc = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
  try {
    for (let p = 1; p <= Math.min(150, doc.numPages); p++) {
      if (only && !only.has(p)) continue;
      const pg = await doc.getPage(p);
      if (!only) {
        let tx = "";
        try {
          tx = LbTx(await pg.getTextContent());
        } catch {}
        if ((tx.match(/[a-zа-яіїєё]/gi) || []).length >= 150 && /\d/.test(tx)) {
          try {
            pg.cleanup();
          } catch {}
          if ((await cb({ t: tx }, p)) === !1) break;
          continue;
        }
      }
      const v1 = pg.getViewport({ scale: 1 }),
        sc = Math.min(3, 1900 / Math.max(v1.width, v1.height)),
        vp = pg.getViewport({ scale: sc }),
        c = document.createElement("canvas");
      ((c.width = Math.round(vp.width)), (c.height = Math.round(vp.height)));
      const cx = c.getContext("2d");
      ((cx.fillStyle = "#fff"), cx.fillRect(0, 0, c.width, c.height), await pg.render({ canvasContext: cx, viewport: vp }).promise);
      let u = c.toDataURL("image/jpeg", 0.85);
      u.length > 1900 * 1024 && (u = c.toDataURL("image/jpeg", 0.7));
      c.width = c.height = 0;
      try {
        pg.cleanup();
      } catch {}
      if ((await cb(u, p)) === !1) break;
    }
  } finally {
    try {
      await doc.destroy();
    } catch {}
  }
}
const LbQT = () => {
  const d = new Date();
  d.setUTCHours(24, 0, 0, 0);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};
async function LbRq(im) {
  for (let t = 0; ; t++) {
    let st = 0,
      b = null;
    try {
      const r = await fetch(Ot.replace(/\/$/, "") + "/api/labs/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(typeof im == "string" ? { initData: B.initData, img: im, l: Q } : { initData: B.initData, txt: im.t, l: Q }),
      });
      st = r.status;
      b = await r.json().catch(() => null);
    } catch (e) {
      st = 0;
    }
    if (b && b.ok) return b;
    const er = (b && b.error) || "";
    if (er === "limit") return { error: "limit" };
    if (st === 401 || er === "auth") return { error: "auth" };
    if (st === 413 || er === "too large") return { error: "big" };
    if (er === "read" || er === "img") return { error: er };
    if (er === "busy" && b.why === "quota") return { error: "quota" };
    const sl = st === 429;
    if (t < (sl ? 4 : 2)) {
      await new Promise(r => setTimeout(r, sl ? 15e3 : [3e3, 8e3][t]));
      continue;
    }
    return { error: sl ? "slow" : er === "busy" || st >= 500 ? "busy" : "net", why: (b && b.why) || (st ? "http " + st : "") };
  }
}
async function LbJson(JF) {
  let bad = "";
  const Qs = [];
  for (const f of JF) {
    try {
      const o0 = JSON.parse(await f.text()),
        L = Array.isArray(o0) ? o0 : (o0 && (o0.studies || o0.labs || (o0.data && o0.data.labs))) || [];
      for (const s0 of L) {
        if (!s0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(s0.d || "")) || !Array.isArray(s0.it)) continue;
        const it = s0.it
          .filter(r => Array.isArray(r) && r[0] && LbX(r[2]) != null)
          .slice(0, 200)
          .map(r => [Y(String(r[0]), 80), String(r[1] || "").slice(0, 40), LbX(r[2]), Y(String(r[3] ?? ""), 20), LbX(r[4]), LbX(r[5])]);
        it.length && Qs.push({ who: o.lwho || "", d: s0.d, lab: Y(String(s0.lab || ""), 40), it, src: 1 });
      }
    } catch {
      bad = bad || f.name || "JSON";
    }
  }
  if (!Qs.length) {
    (k("warn"), LbMsg(a("В файле нет результатов анализов.")));
    return;
  }
  Qs.sort((x, z) => (x.d < z.d ? -1 : x.d > z.d ? 1 : 0));
  ((o.confirm = null), (o.lbq = Qs.slice(1)), (o.lbqn = Qs.length), (o.lbqi = 1), (o.lbqs = 0), (o.lbe = Qs[0]), k("ok"), H(LbEV(), "lbe"));
  bad && tt(bad + ": " + a("Не получилось открыть файл. Попробуйте фото или скриншот."), 4e3);
}
async function LbFiles(F) {
  if (!F || !F.length) return;
  const JF = [...F].filter(f => /json/i.test(f.type || "") || /\.json$/i.test(f.name || ""));
  if (JF.length) {
    await LbJson(JF);
    return;
  }
  if (!(Ot && ht)) {
    LbMsg(a("Распознавание работает в приложении в Telegram. Результаты можно ввести вручную."));
    return;
  }
  let err = "",
    why = "",
    bad = 0,
    done = 0,
    stop = !1,
    n = 0,
    run = 0;
  const R = [],
    W = [],
    LbPr = () => LbMsg("⏳ " + (n > 1 ? a("Читаю страницу ") + done + " " + a("из") + " " + n + "…" : a("Читаю результаты…"))),
    FB = new Map(),
    RP = [],
    fire = (im, fi, i, pg) => {
      run++;
      (async () => {
        const tx = typeof im != "string",
          r = await LbRq(im);
        im = null;
        (done++, LbPr());
        if (!r || !r.ok) {
          const e2 = (r && r.error) || "net";
          if ((e2 === "read" || e2 === "img") && tx && pg) {
            FB.has(fi) || FB.set(fi, new Set());
            FB.get(fi).add(pg);
          } else {
            e2 !== "read" && e2 !== "img" && bad++;
            (e2 === "read" || e2 === "img") && pg && RP.push([fi, pg]);
            (err === "" || err === "read" || err === "img") && (err = e2);
            e2 !== "read" && e2 !== "img" && ((err = e2), (why = r.why || why));
            (e2 === "limit" || e2 === "auth" || e2 === "quota") && (stop = !0);
          }
        } else R[i] = { ...r, fi, i: fi * 1e4 + (pg || i) };
        run--;
        const w = W.shift();
        w && w();
      })();
    },
    put = async (im, fi, pg) => {
      if (stop || n >= 150) return !1;
      run >= 3 && (await new Promise(r => W.push(r)));
      if (stop) return !1;
      fire(im, fi, n++, pg);
      return n < 150;
    },
    idle = () =>
      new Promise(r => {
        const t = setInterval(() => {
          run || (clearInterval(t), r());
        }, 150);
      });
  /* 23.12: each file on its own: one broken file stopped the rest, without a word */ for (
    let fi = 0;
    fi < F.length && !stop && n < 150;
    fi++
  )
    try {
      const f = F[fi],
        pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");
      LbMsg("⏳ " + a(pdf ? "Открываю PDF…" : "Готовлю фото…") + (F.length > 1 ? " " + (fi + 1) + " " + a("из") + " " + F.length : ""));
      if (pdf) await LbPdf(f, (im, p) => put(im, fi, p));
      else {
        let j = 0;
        for (const im of await LbImg(f)) if ((await put(im, fi, ++j)) === !1) break;
      }
    } catch {
      bad++;
    }
  if (!n && bad) {
    LbMsg(a("Не получилось открыть файл. Попробуйте фото или скриншот."));
    return;
  }
  LbPr();
  await idle();
  if (FB.size && !stop) {
    for (const [fi, S] of FB) {
      if (stop) break;
      const n0 = n;
      try {
        await LbPdf(F[fi], (im, p) => put(im, fi, p), S);
      } catch {
        bad += Math.max(1, S.size - (n - n0));
        err = err || "read";
      }
    }
    await idle();
  }
  const Rs = R.filter(Boolean);
  LbOrd(Rs);
  for (const r of Rs)
    if (!r.d) {
      const sf = Rs.filter(x => x.fi === r.fi && x.d),
        pv = sf.filter(x => x.i < r.i).pop() || sf.find(x => x.i > r.i);
      pv && ((r.d = pv.d), (r.lab = r.lab || pv.lab));
    }
  for (const r of Rs) {
    r.lk = LbLK(r.lab);
    if (!r.lk && r.d) {
      const o2 = Rs.find(x => x.fi === r.fi && x.d === r.d && x.lk) || Rs.find(x => x.d === r.d && LbLK(x.lab));
      o2 && ((r.lk = LbLK(o2.lab)), (r.lab = o2.lab));
    }
  }
  const DK = [...new Set(Rs.filter(x => x.d).map(x => x.d + "|" + x.lk))];
  if (DK.length === 1) {
    const r0 = Rs.find(x => x.d);
    for (const r of Rs) r.d || ((r.d = r0.d), (r.lk = r0.lk), (r.lab = r.lab || r0.lab));
  }
  const G0 = new Map();
  for (const r of Rs) {
    const gk = r.d ? r.d + "|" + r.lk : "nd" + r.fi;
    let g = G0.get(gk);
    g || ((g = { d: r.d, lab: "", it: [], seen: new Map() }), G0.set(gk, g));
    g.lab = g.lab || r.lab || "";
    for (const x of r.items || []) {
      if (LbRG.test(LbSN(x.n))) continue;
      const row = [LbSN(x.n), x.k || "", x.v, x.u || "", x.lo, x.hi],
        kk = LbKey(row) + "|" + LbX(x.v),
        R0 = g.seen.get(kk);
      R0
        ? R0[4] == null && R0[5] == null && (row[4] != null || row[5] != null) && ((R0[4] = row[4]), (R0[5] = row[5]))
        : (g.seen.set(kk, row), g.it.push(row));
    }
  }
  if (!G0.size) {
    (k("warn"),
      LbMsg(
        err === "limit"
          ? a("Лимит на сегодня исчерпан (150 страниц). Попробуйте завтра или введите результаты вручную.")
          : err === "read" || err === "img"
            ? a("Не получилось прочитать результаты. Сфотографируйте бланк ровно, при хорошем свете, или добавьте PDF.")
            : err === "auth"
              ? a("Сессия Telegram устарела. Закройте и снова откройте мини‑приложение.")
              : err === "quota"
                ? a("Распознавание на сегодня исчерпано. Оно обновится в {t}. Пока можно ввести результаты вручную.").replace("{t}", LbQT())
                : err === "big"
                  ? a("Файл слишком большой. Попробуйте скриншот или фото.")
                  : err === "busy" || err === "slow"
                    ? a("Сервис распознавания сейчас перегружен. Попробуйте через несколько минут или введите результаты вручную.") +
                      (K.owner && why ? " (" + why + ")" : "")
                    : a("Нет связи с сервером. Попробуйте ещё раз.") + (K.owner && why ? " (" + why + ")" : ""),
      ));
    return;
  }
  err === "limit"
    ? tt(a("Лимит на сегодня: часть страниц не прочитана. Остальное можно добавить завтра."))
    : err === "quota"
      ? tt(a("Распознавание на сегодня исчерпано: часть страниц не прочитана. Остальное добавьте после {t}.").replace("{t}", LbQT()))
      : bad
        ? tt(a("Не прочитано страниц:") + " " + bad + ". " + a("Добавьте их ещё раз."))
        : (RP.splice(0, RP.length, ...RP.filter(([fi]) => /pdf/i.test(F[fi].type || "") || /\.pdf$/i.test(F[fi].name || ""))), RP.length) &&
          tt(
            a("Без результатов страницы:") +
              " " +
              RP.map(([fi, pg]) => (F.length > 1 ? fi + 1 + "." : "") + pg).join(", ") +
              ". " +
              a("Если результаты там есть — добавьте эти страницы скриншотом."),
          );
  const Qs = [...G0.values()]
    .sort((x, z) => ((x.d || "9") < (z.d || "9") ? -1 : 1))
    .map(g => ({ who: o.lwho || "", d: g.d || mt(), lab: g.lab, it: g.it, src: 1, nd: !g.d }));
  (Qs.forEach(LbNf),
    (o.confirm = null),
    (o.lbq = Qs.slice(1)),
    (o.lbqn = Qs.length),
    (o.lbqi = 1),
    (o.lbqs = 0),
    (o.lbe = Qs[0]),
    k("ok"),
    H(LbEV(), "lbe"));
}
// one sheet = one study (bug 10.12, Esculab: 4 screenshots of one order became 4 studies — the AI read the birth date / a form date as the date on some pages):
// pages with the same order number (server hash «o», api ≥ 10.12) take one date (the latest) and one lab; a page without «o» in a file of one order joins it.
// bug 10.12: the AI sometimes returns a number printed on EVERY sheet (form / licence) as the order → years of sheets became one study on the latest date;
// a page more than 3 days away from that date joins it only when none of its markers has another value in the order (ALT 74.3 on 11.11 and ALT 84.5 on 10.12 are two sheets);
// one order = the date at least half of its dated pages agree on (a few pages may show a birth / form date); a group with no such date (sheets of different days) or with different labs is not one order: its pages keep their own dates
function LbOrd(Rs) {
  const F0 = new Map();
  for (const r of Rs)
    if (r.o) {
      F0.has(r.fi) || F0.set(r.fi, new Set());
      F0.get(r.fi).add(r.o);
    }
  for (const r of Rs)
    if (!r.o) {
      const S = F0.get(r.fi);
      S && S.size === 1 && (r.o = [...S][0]);
    }
  const O = new Map();
  for (const r of Rs) r.o && (O.has(r.o) || O.set(r.o, []), O.get(r.o).push(r));
  for (const L of O.values()) {
    const C = new Map();
    for (const x of L) x.d && x.d <= mt() && C.set(x.d, (C.get(x.d) || 0) + 1);
    const T = [...C.entries()].sort((x, z) => z[1] - x[1] || (x[0] < z[0] ? 1 : -1)),
      lk = [...new Set(L.map(x => LbLK(x.lab)).filter(Boolean))];
    if (lk.length > 1 || (T.length > 1 && (T[0][1] === T[1][1] || T[0][1] * 2 < T.reduce((n, x) => n + x[1], 0)))) {
      for (const x of L) x.o = "";
      continue;
    }
    const d = T.length ? T[0][0] : "",
      lab = (L.find(x => x.lab) || {}).lab || "",
      far = x => d && x.d && Math.abs(Date.parse(x.d) - Date.parse(d)) > 3 * 864e5,
      rk = it => LbKey([LbSN(it.n), it.k || "", it.v, it.u || ""]),
      M = new Map();
    for (const x of L)
      if (!far(x))
        for (const it of x.items || []) {
          const k = rk(it);
          M.has(k) || M.set(k, new Set());
          M.get(k).add(LbX(it.v));
        }
    for (const x of L) {
      if (
        far(x) &&
        (x.items || []).some(it => {
          const S = M.get(rk(it));
          return S && !S.has(LbX(it.v));
        })
      ) {
        x.o = "";
        continue;
      }
      (d && (x.d = d), (x.lab = lab || x.lab));
    }
  }
}
// sample material after the name («…(RDW-CV)цільна кров ЗАК», «АЛТ сироватка крові») and the row number «1. » are not part of the name (10.12)
// reference group lines («Дорослі жінки», «Вагітні жінки II триместр», «Чоловіки») are not markers: a tile cut inside a long list made them rows (bug 10.12, 55 instead of 33)
const LbRG =
  /^\s*(?:\d{1,2}[.)]\s*)?(?:вагітн|беремен|pregnan|дорослі|дорослы|взросл|adults?\b|жінк|женщ|wom[ae]n\b|females?\b|чолов|мужч|men\b|males?\b|діт|дет[иея]|child|новонар|newborn|немовл|постменопауз|postmenop|менопауз|menopaus|[фл]\.\s?ф\.|фолікулін\S* фаз|фолликуляр\S* фаз|follicular phase|лютеїнов\S* фаз|лютеинов\S* фаз|luteal|овуляц|ovulat|[ivx]+\s+триместр|триместр|trimester|хлопч|дівч|девоч|мальчик|boys|girls|до\s*\d+\s*(?:р|л|міс|мес|тиж|нед|дн)|\d+\s*[-–]\s*\d+\s*(?:р\.|рок|рік|лет|год|міс|мес|днів|дней|тиж|нед))/i;
const LbSN = n =>
  String(n || "")
    .replace(
      /[\s(,–-]*(?:(?:цільна|цельная|венозна|венозная|капілярна|капиллярная)\s*(?:кров|крові|крови|кровь)(?:\s*\(?\s*(?:зак|оак|edta|едта)\s*\)?)?|(?:кров|крові|крови|кровь)\s*\(?\s*(?:зак|оак|edta|едта)\s*\)?|(?:сироватка|сыворотка|плазма)\s+(?:крові|крови)|(?:whole blood|serum|plasma))\s*\)?\s*$/i,
      "",
    )
    .replace(/^\s*\d{1,2}[.)]\s+(?=\D)/, "")
    .trim() || String(n || "");
// owner 10.12: every sheet has its own range and every lab is kept apart — a missing range is taken only from an earlier sheet of the SAME lab
function LbNf(e) {
  const S = LbS(e.who || "")
      .filter(s => !s._demo)
      .sort((x, z) => (x.d < z.d ? 1 : x.d > z.d ? -1 : 0)),
    lk = LbLK(e.lab);
  for (const r of e.it) {
    if ((r[4] != null && r[4] !== "") || (r[5] != null && r[5] !== "")) continue;
    const kk = LbKey(r),
      u = LbU(r[3]);
    let best = null;
    for (const s of S) {
      if (!lk || LbLK(s.lab) !== lk) continue;
      for (const q of s.it || []) {
        if ((LbX(q[4]) == null && LbX(q[5]) == null) || LbKey(q) !== kk || LbU(q[3]) !== u) continue;
        best || (best = { s, q });
      }
    }
    best && ((r[4] = LbX(best.q[4])), (r[5] = LbX(best.q[5])), (r[6] = LbDL(best.s.d) + (best.s.lab ? " · " + best.s.lab : "")));
  }
}
function LbPut(e) {
  const it = e.it.map(r => [Y(r[0], 80), r[1] || "", LbX(r[2]), Y(r[3], 20), LbX(r[4]), LbX(r[5])]).filter(r => r[0] && r[2] != null);
  if (!it.length) return 0;
  const L = LbArr(e.who),
    lab = Y(e.lab, 40);
  if (e.id) {
    const s0 = L.find(x => x.id === e.id);
    s0 && ((s0.d = e.d), (s0.it = it), (s0.lab = lab));
  } else {
    const ex = L.find(x => x.d === e.d && LbLK(x.lab) === LbLK(lab));
    if (ex) {
      const U = new Set();
      for (const r of it) {
        const kk = LbKey(r);
        let j = ex.it.findIndex((q, i) => !U.has(i) && LbKey(q) === kk && LbX(q[2]) === r[2]);
        j < 0 && (j = ex.it.findIndex((q, i) => !U.has(i) && LbKey(q) === kk));
        j >= 0 ? ((ex.it[j] = r), U.add(j)) : (ex.it.push(r), U.add(ex.it.length - 1));
      }
    } else L.push({ id: "lb" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d: e.d, lab, it });
  }
  return it.length;
}
const LbDok = d => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && d <= mt();
function LbDone(n, w) {
  (LbSv(w),
    (o.lbe = null),
    (o.lbq = null),
    (o.lsec = "st"),
    (o.lbop = void 0),
    k("ok"),
    W(),
    tt("✅ " + (n > 1 ? a("Сохранено анализов: ") + n : a("Анализы сохранены"))),
    A());
}
document.addEventListener("change", e => {
  const t = e.target;
  t && t.id === "lbf" && (LbFiles([...(t.files || [])]), (t.value = ""));
});
