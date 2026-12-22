const Qe = [
    ["chest", "Грудь"],
    ["neck", "Шея"],
    ["bic", "Бицепс"],
    ["waist", "Живот"],
    ["glu", "Ягодицы"],
    ["thigh", "Бедро"],
    ["calf", "Голень"],
    ["bw", "Вес тела"],
    ["hgt", "Рост"],
    ["age", "Возраст"],
    ["waistn", "Талия"],
  ],
  QeO = ["chest", "neck", "bic", "waistn", "waist", "glu", "thigh", "calf", "bw", "hgt", "age"].map(k => {
    const r = Qe.findIndex(e => e[0] === k);
    return [k, Qe[r][1], r];
  }),
  ni = {
    chest: { x: 0, y: 96, p: [163, 224] },
    neck: { x: 210, y: 110, p: [180, 182] },
    bic: { x: 0, y: 236, p: [124, 262] },
    waistn: { x: 210, y: 222, p: [180, 264] },
    waist: { x: 210, y: 330, p: [180, 298] },
    glu: { x: 0, y: 372, p: [137, 336] },
    thigh: { x: 210, y: 438, p: [208, 404] },
    calf: { x: 0, y: 508, p: [145, 492] },
    bw: { x: 100, y: 604, p: null },
    hgt: { x: 0, y: 0, p: null },
    age: { x: 210, y: 0, p: null },
  };
let yt = null;
async function Os() {
  if (yt) return yt;
  const t = await nt.get(["meas"]);
  if (((yt = DvMs(zt(t.meas, []))), !yt.length && o.demo)) {
    const e = n => {
      const s = new Date();
      return (s.setDate(s.getDate() - n), q(s));
    };
    ((yt = [
      [e(56), 105, 41, 32, 98, 106, 57, 37, 85],
      [e(28), 104, 40, 32.5, 98.5, 106.5, 57.5, 36.5, 85.3],
      [e(0), 103, 39, 33, 99, 107, 58, 36, 85.6],
    ]),
      (yt._demo = 1));
  }
  return yt;
}
function yd() {
  if (!(yt && yt._demo)) {
    for (yt.sort((t, e) => (t[0] < e[0] ? -1 : 1)); yt.length > 60;) yt.splice(1, 1);
    nt.set("meas", JSON.stringify(yt));
  }
}
const aa = t => Qe.findIndex(e => e[0] === t) + 1;
let rt = null;
function $l(t) {
  if (!t) return "";
  !rt &&
    !$l._ld &&
    (($l._ld = 1),
    Gn()
      .then(() => A())
      .catch(() => {}));
  let e = "";
  const n = s => {
    if (Array.isArray(s))
      for (const i of s) {
        const l = Array.isArray(i) ? i[0] : i && (i.d || i.date);
        typeof l == "string" && /^\d{4}-\d{2}-\d{2}/.test(l) && l > e && (e = l.slice(0, 10));
      }
  };
  if (rt) for (const s of Object.keys(rt)) I(s, t) && n(rt[s]);
  try {
    const s = me(t);
    s && n(s.m);
  } catch {}
  return e;
}
function ai(t, e, n, s) {
  const i = $l(t),
    l = i ? z(i) : null;
  return (
    '<button class="' +
    (e || "btn wide") +
    (i ? " mhave" : "") +
    '"' +
    (n ? ' style="' + n + '"' : "") +
    ' data-a="mreq" data-x="' +
    y(t) +
    '">' +
    (i
      ? "✓ " + a("Замеры есть") + " · " + l.getDate() + " " + ie[l.getMonth()] + "<small>" + a("Запросить новые") + "</small>"
      : (s || "📩") + " " + a((e && e.includes("wide")) || !e ? "Попросить клиента сделать замеры" : "Запросить замеры")) +
    "</button>"
  );
}
async function Gn() {
  if (rt) return rt;
  const t = await nt.get(["cmeas"]);
  return ((rt = DvCm(zt(t.cmeas, {}))), CkA("m", rt) + CiRk(rt, 1) && js(), CkQ("cmeas"), CiCh && ((CiCh = 0), an()), rt);
}
function js() {
  nt.set("cmeas", JSON.stringify(rt));
}
const zl = () => (o.mwho && rt && rt[o.mwho] ? rt[o.mwho] : yt);
function si(t) {
  const e = aa(t);
  return (zl() || []).filter(n => n[e] > 0).map(n => ({ d: n[0], v: n[e] }));
}
const On = t => (Math.round(t * 10) / 10).toFixed(1).replace(".", Q === "en" ? "." : ","),
  Va = t => (t === "bw" ? Z() : a(t === "age" ? "лет" : "см")),
  Ya = (t, e) => (t === "bw" ? On(BwR(e)) : t === "age" || t === "hgt" ? String(Math.round(e)) : On(e));
function MdS(k, g) {
  g = g === "dry" ? "loss" : g;
  const W = k === "waist" || k === "waistn";
  if (g === "loss") return k === "bic" ? 1 : -1;
  if (g === "mass") return W ? -1 : k === "neck" ? 0 : 1;
  if (g === "recomp") return W ? -1 : k === "bw" || k === "neck" ? 0 : 1;
  if (g === "keep") return W ? -1 : 0;
  return null;
}
function Mdc(k, d, who) {
  if (!d) return "";
  let g = "";
  try {
    g = Fi(who || "");
  } catch {}
  const S = MdS(k, g);
  return S == null ? (d > 0 ? "up" : "down") : S ? (d * S > 0 ? "good" : "bad") : "neu";
}
function y0(t) {
  const e = si(t),
    n = ni[t],
    s = e[0],
    i = e[e.length - 1],
    l = i && s ? Math.round((i.v - s.v) * 10) / 10 : 0,
    r = a(Qe.find(c => c[0] === t)[1]);
  return (
    '<button class="mcard' +
    (t === "bw" ? " wide" : "") +
    (i ? " has" : "") +
    '" data-a="mhist" data-x="' +
    t +
    '" style="left:' +
    (n.x / 360) * 100 +
    "%;top:" +
    (n.y / 680) * 100 +
    '%"><span class="mname">' +
    r +
    "</span>" +
    (i
      ? '<span class="mval"><b>' +
        Ya(t, i.v) +
        "</b> " +
        (t === "age" || t === "hgt" ? Va(t) : "/ " + a("нач.") + " " + Ya(t, s.v) + Va(t)) +
        "</span>" +
        (t === "age" || t === "hgt"
          ? ""
          : '<span class="mdelta ' +
            Mdc(t, l, o.mwho) +
            '">' +
            (l > 0 ? "+" : "") +
            On(t === "bw" ? BwR(l) : l) +
            " " +
            Va(t) +
            (l > 0 ? " ↑" : l < 0 ? " ↓" : "") +
            "</span>")
      : '<span class="mval muted">' + a("нет данных") + "</span>") +
    "</button>"
  );
}
function wd() {
  const t = o.mwho;
  try {
    if (t) return JSON.parse(localStorage.getItem("tb_msexc") || "{}")[t] || "m";
    const e = localStorage.getItem("tb_msex");
    if (e) return e;
    for (const n of ["tb_food", "tb_gen"]) {
      const s = JSON.parse(localStorage.getItem(n) || "{}");
      if (s && s.sex) return s.sex;
    }
  } catch {}
  return "m";
}
const w0 = {
  chest: [160, 250],
  neck: [180, 180],
  bic: [127, 266],
  waistn: [180, 272],
  waist: [180, 308],
  glu: [133, 348],
  thigh: [208, 402],
  calf: [146, 490],
};
function v0() {
  const t = [
      [0, 106],
      [9, 108],
      [15, 114],
      [18, 126],
      [18, 140],
      [16, 153],
      [12, 163],
      [8, 170],
      [8, 180],
      [24, 189],
      [44, 196],
      [56, 204],
      [63, 218],
      [64, 236],
      [63, 256],
      [66, 278],
      [70, 300],
      [74, 322],
      [76, 336],
      [80, 352],
      [78, 366],
      [70, 364],
      [66, 350],
      [64, 336],
      [58, 312],
      [52, 290],
      [48, 270],
      [45, 248],
      [42, 232],
      [43, 248],
      [40, 268],
      [36, 290],
      [38, 310],
      [44, 328],
      [49, 346],
      [53, 370],
      [53, 400],
      [47, 430],
      [45, 448],
      [49, 472],
      [46, 502],
      [39, 546],
      [39, 566],
      [45, 580],
      [47, 592],
      [30, 595],
      [24, 588],
      [24, 566],
      [21, 522],
      [18, 490],
      [18, 448],
      [13, 412],
      [8, 380],
      [0, 364],
    ],
    e = wd() === "f",
    n = [
      [0, 106],
      [9, 108],
      [15, 114],
      [18, 126],
      [18, 140],
      [16, 153],
      [12, 163],
      [7, 171],
      [7, 181],
      [20, 190],
      [36, 197],
      [46, 205],
      [52, 218],
      [54, 236],
      [56, 256],
      [60, 278],
      [65, 300],
      [70, 322],
      [73, 336],
      [77, 352],
      [75, 366],
      [67, 364],
      [63, 350],
      [61, 336],
      [56, 312],
      [50, 290],
      [46, 270],
      [43, 250],
      [40, 234],
      [41, 248],
      [39, 264],
      [32, 284],
      [32, 298],
      [40, 316],
      [50, 336],
      [56, 354],
      [56, 376],
      [52, 402],
      [45, 430],
      [42, 448],
      [45, 472],
      [42, 502],
      [35, 546],
      [35, 566],
      [41, 580],
      [43, 592],
      [28, 595],
      [22, 588],
      [22, 566],
      [19, 522],
      [16, 490],
      [16, 448],
      [11, 412],
      [6, 380],
      [0, 370],
    ];
  e && t.splice(0, t.length, ...n);
  const s = t
      .map(([d, u]) => [180 + d, u])
      .concat(
        t
          .slice(1, -1)
          .reverse()
          .map(([d, u]) => [180 - d, u]),
      ),
    l = (d => {
      const u = d.length;
      let h = "M" + d[0][0] + " " + d[0][1];
      for (let m = 0; m < u; m++) {
        const f = d[(m - 1 + u) % u],
          b = d[m],
          v = d[(m + 1) % u],
          x = d[(m + 2) % u],
          M = 0.18;
        h +=
          "C" +
          (b[0] + (v[0] - f[0]) * M).toFixed(1) +
          " " +
          (b[1] + (v[1] - f[1]) * M).toFixed(1) +
          " " +
          (v[0] - (x[0] - b[0]) * M).toFixed(1) +
          " " +
          (v[1] - (x[1] - b[1]) * M).toFixed(1) +
          " " +
          v[0] +
          " " +
          v[1];
      }
      return h + "Z";
    })(s),
    r = d => d + " " + d.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (u, h, m, f) => 360 - parseFloat(h) + " " + f);
  let c = [
    "M180 204 L180 302",
    "M180 236 Q166 244 148 234 Q140 226 142 214",
    "M147 207 Q156 200 170 202",
    "M141 214 Q134 226 128 238",
    "M167 256 Q173 258 180 256",
    "M168 274 Q174 276 180 274",
    "M169 292 Q175 294 180 292",
    "M154 252 Q150 276 156 304 Q164 322 176 336",
    "M126 250 Q122 266 124 282",
    "M157 380 Q150 404 154 428",
    "M168 370 Q172 400 166 432",
    "M160 438 Q166 444 172 438",
    "M146 470 Q150 492 150 512",
  ]
    .map(r)
    .join(" ");
  e &&
    (c =
      [
        "M180 206 L180 236",
        "M147 208 Q158 202 170 204",
        "M150 250 Q155 268 173 265",
        "M164 330 Q172 338 180 340",
        "M157 384 Q152 408 156 430",
        "M162 438 Q167 443 173 438",
        "M146 468 Q150 490 150 508",
      ]
        .map(r)
        .join(" ") + " M180 294 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0");
  const p = d => si(d).length > 0;
  return (
    '<svg class="mbody" viewBox="0 0 360 680" aria-hidden="true"><defs><linearGradient id="mbg" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#C9D2E2"/><stop offset=".45" stop-color="#7C879C"/><stop offset="1" stop-color="#363C4A"/></linearGradient><linearGradient id="mtint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".05"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".28"/></linearGradient><linearGradient id="mrim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--accent)" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".95"/></linearGradient><radialGradient id="mhl" cx=".42" cy=".3" r=".45"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="mhalo" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/><stop offset=".4" stop-color="var(--accent)" stop-opacity=".10"/><stop offset=".78" stop-color="var(--accent)" stop-opacity="0"/></radialGradient><radialGradient id="mfloor"><stop offset="0" stop-color="var(--accent)" stop-opacity=".55"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></radialGradient><filter id="mblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><filter id="mdotg" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5"/></filter><clipPath id="mclip"><path d="' +
    l +
    '"/></clipPath></defs><ellipse cx="180" cy="300" rx="190" ry="300" fill="url(#mhalo)"/><ellipse cx="180" cy="598" rx="110" ry="16" fill="url(#mfloor)"/><ellipse cx="180" cy="598" rx="62" ry="6" fill="var(--accent)" opacity=".35" filter="url(#mdotg)"/>' +
    (e
      ? '<path d="M180 94 C146 94 148 128 151 150 C154 178 150 204 144 222 Q162 230 180 226 Q198 230 216 222 C210 204 206 178 209 150 C212 128 214 94 180 94Z" fill="#4A5163" stroke="var(--accent)" stroke-width="1.2" stroke-opacity=".6"/>'
      : "") +
    '<path d="' +
    l +
    '" fill="none" stroke="var(--accent)" stroke-width="10" opacity=".55" filter="url(#mblur)"/><path d="' +
    l +
    '" fill="url(#mbg)"/><path d="' +
    l +
    '" fill="url(#mtint)"/><g clip-path="url(#mclip)"><rect x="0" y="100" width="360" height="520" fill="url(#mhl)"/><path d="' +
    c +
    '" fill="none" stroke="#232733" stroke-width="2" stroke-linecap="round" opacity=".55"/><path d="' +
    c +
    '" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".16" transform="translate(-1,-1)"/></g>' +
    (e ? '<path d="M162 128 C160 104 200 98 199 126 C192 112 176 110 162 128Z" fill="#4A5163"/>' : "") +
    '<path d="' +
    l +
    '" fill="none" stroke="url(#mrim)" stroke-width="1.6" opacity=".9"/>' +
    Qe.filter(([d]) => ni[d].p)
      .map(([d]) => {
        const u = e ? Object.assign({}, ni[d], { p: w0[d] }) : ni[d],
          h = u.x < 180 ? u.x + 150 : u.x,
          m = u.y + 24,
          f = p(d),
          b = f ? "var(--accent)" : "#fff";
        return (
          '<polyline points="' +
          h +
          "," +
          m +
          " " +
          (u.x < 180 ? h + 14 : h - 14) +
          "," +
          m +
          " " +
          u.p[0] +
          "," +
          u.p[1] +
          '" fill="none" stroke="var(--accent)" stroke-width="1.3" opacity="' +
          (f ? 0.9 : 0.5) +
          '"/>' +
          (f
            ? '<circle class="mpulse" cx="' + u.p[0] + '" cy="' + u.p[1] + '" r="5" fill="none" stroke="var(--accent)" stroke-width="2"/>'
            : "") +
          '<circle cx="' +
          u.p[0] +
          '" cy="' +
          u.p[1] +
          '" r="7" fill="' +
          b +
          '" opacity=".55" filter="url(#mdotg)"/><circle cx="' +
          u.p[0] +
          '" cy="' +
          u.p[1] +
          '" r="4.2" fill="#fff" stroke="' +
          b +
          '" stroke-width="' +
          (f ? 2 : 0) +
          '"/>'
        );
      })
      .join("") +
    "</svg>"
  );
}
function x0() {
  if (!yt || !rt) return (Promise.all([Os(), Gn()]).then(() => A()), '<div class="empty">' + a("Загружаем…") + "</div>");
  o.mwho && !rt[o.mwho] && (o.mwho = null);
  const t = Object.keys(rt),
    e = zl(),
    n = e[e.length - 1],
    s = !o.mwho;
  let i = "";
  const l = wd();
  ((i +=
    '<div class="seg msex" style="grid-template-columns:1fr 1fr;margin-bottom:8px">' +
    [
      ["m", "♂ " + a("Мужская фигура")],
      ["f", "♀ " + a("Женская фигура")],
    ]
      .map(([c, p]) => '<button data-a="msex" data-x="' + c + '" aria-pressed="' + (l === c) + '"><b>' + p + "</b></button>")
      .join("") +
    "</div>"),
    (i +=
      '<div class="mwrap">' +
      v0() +
      Qe.map(([c]) => y0(c)).join("") +
      "</div>" +
      '<p class="muted" style="text-align:center;font-size:13px;margin:22px 0 10px">' +
      (n
        ? (s ? a("Последние замеры: ") : y(o.mwho) + " · " + a("последние замеры: ")) + R(n[0])
        : a("Добавьте первые замеры — и следите, как меняется тело.")) +
      "</p>"),
    (i += '<button class="mguidebtn" data-a="mguide">💡 ' + a("Как правильно делать замеры и взвешиваться") + " ›</button>"));
  const r = s && go();
  return (
    r &&
      (i +=
        '<div class="kbnote" style="margin:0 0 10px"><p>📩 ' +
        (r.c ? y(r.c) + a(" ждёт ваши замеры.") : a("Тренер ждёт ваши замеры.")) +
        "</p></div>"),
    s
      ? ((i +=
          '<button class="btn primary wide" data-a="' +
          (r ? "mreqgo" : "madd") +
          '">' +
          a(yt.length ? "+ Добавить замеры" : "+ Добавить первые замеры") +
          "</button>"),
        yt.length &&
          !yt._demo &&
          (i += '<button class="btn wide" style="margin-top:8px" data-a="msend">📤 ' + a("Отправить замеры тренеру") + "</button>"),
        yt._demo &&
          (i +=
            '<p class="note" style="text-align:center">' +
            a("Это пример замеров. Ваши данные появятся после первого сохранения.") +
            "</p>"))
      : (i +=
          '<button class="btn primary wide" data-a="mcadd" data-x="' +
          y(o.mwho) +
          '">+ ' +
          a("Внести замеры и вес клиента") +
          "</button>" +
          ai(o.mwho, "btn wide", "margin-top:8px") +
          '<p class="note" style="text-align:center">' +
          a("Клиент получит ссылку с подсказками и формой, внесёт замеры и одной кнопкой пришлёт их вам — они сохранятся в его карточке.") +
          '</p><button class="btn danger wide" style="margin-top:8px" data-a="mcdel">' +
          a(o.confirm === "mcdel" ? "Нажмите ещё раз, чтобы удалить" : "Удалить замеры клиента") +
          "</button>"),
    i
  );
}
function k0(t) {
  return Qe.map(([e, n], s) => (t[s + 1] > 0 ? a(n) + " " + Ya(e, t[s + 1]) + " " + Va(e) : ""))
    .filter(Boolean)
    .join(", ");
}
function M0(t) {
  if (!Array.isArray(t)) return null;
  const e = t
    .slice(-30)
    .filter(n => Array.isArray(n) && /^\d{4}-\d{2}-\d{2}$/.test(n[0]))
    .map(n => [
      n[0],
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(s => {
        const i = +n[s];
        return i > 0 && i < 400 ? Math.round(i * 10) / 10 : 0;
      }),
    ])
    .filter(n => n.slice(1).some(s => s > 0));
  return e.length ? e : null;
}
async function S0(t, e) {
  let n = null;
  try {
    n = await Hn(t.slice(1));
  } catch {}
  const s = n && M0(n.e);
  if (!s) {
    H(
      "<h3>" +
        a("Не удалось открыть замеры") +
        '</h3><p class="muted">' +
        a("Ссылка повреждена. Попросите клиента отправить замеры ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Закрыть") +
        "</button>",
      "err",
    );
    return;
  }
  if (OwnL(n.un)) return;
  (await Gn(), (o._recvB = { list: s, h: e, c: Y(n.c, 30), un: ga(n.un), ci: CiInU(n.ci) }), H(T0(), "brecv"));
}
const go = () => {
  try {
    return JSON.parse(localStorage.getItem("tb_mreq") || "null");
  } catch {
    return null;
  }
};
async function A0(t, e) {
  let n = null;
  try {
    n = await Hn(t.slice(1));
  } catch {}
  if (!n || typeof n != "object") {
    H(
      "<h3>" +
        a("Не удалось открыть запрос") +
        '</h3><p class="muted">' +
        a("Ссылка повреждена. Попросите тренера отправить её ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Понятно") +
        "</button>",
      "err",
    );
    return;
  }
  const s = { n: Y(n.n, 30), c: Y(n.c, 30), u: Y(n.u, 40).replace(/[^A-Za-z0-9_]/g, ""), t: Date.now(), ci: CiV0(n.ci) ? n.ci : void 0 };
  CcAdd(n.ci, n.c, n.u);
  try {
    localStorage.setItem("tb_mreq", JSON.stringify(s));
  } catch {}
  ((o.seen = [e, ...o.seen].slice(0, 30)),
    nt.set("seen", JSON.stringify(o.seen)),
    (o.tab = "prog"),
    (o.ptab = "meas"),
    (o.pwho = ""),
    (o.mwho = null),
    A(),
    H(E0(), "mreq"));
}
function E0() {
  const t = go() || {};
  return (
    '<div class="eyebrow">📩 ' +
    a("Запрос от тренера") +
    '</div><h3 style="margin:4px 0 6px">' +
    (t.c ? y(t.c) + a(" просит сделать замеры тела и взвешивание") : a("Ваш тренер просит сделать замеры тела и взвешивание")) +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:14px">' +
    a("Это займёт 5 минут. Заполните, что получится — можно только вес. Потом отправьте замеры тренеру одной кнопкой.") +
    '</p><details class="mguide" open><summary>💡 ' +
    a("Как правильно мерить") +
    '</summary><div class="mgbody">' +
    Ul() +
    '</div></details><button class="btn primary wide" data-a="mreqgo">📏 ' +
    a("Внести замеры") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Позже") +
    "</button>"
  );
}
