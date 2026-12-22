const OSt = [100, 500, 1e3, 2500, 5e3, 1e4, 25e3, 5e4, 1e5, 25e4, 5e5, 1e6];
function OdoN() {
  let n = 0,
    w = 0;
  const s = Ra(Date.now());
  for (const h of o.hist) {
    let c = 0;
    c = (h.sets || []).length;
    ((n += c), h.s >= s && (w += c));
  }
  return { n, w };
}
let OdS = null,
  OdT = 0;
function OdoF(n) {
  const x = OSt.find(v => v > n) || 1e6,
    v0 = OSt[OSt.indexOf(x) - 1] || 0;
  return {
    pc: n >= 1e6 ? 100 : Math.max(1, Math.min(100, ((n - v0) / (x - v0)) * 100)),
    t:
      n >= 1e6
        ? a("Миллион! 🏆")
        : a((n - v0) / (x - v0) >= 0.8 ? "Почти! Ещё {n} до {g}" : "Ещё {n} — и рубеж {g} ваш")
            .replace("{n}", at(x - n))
            .replace("{g}", at(x)),
  };
}
function OdoP(n) {
  if (OdS == null) {
    let r = null;
    try {
      r = localStorage.getItem("tb_odo");
    } catch {}
    OdS = r == null ? n : +r || 0;
  }
  (OdS > n || OdS < 0 || !(OdS >= 0)) && (OdS = n);
  return OdS;
}
function ODO() {
  const { n, w } = OdoN(),
    p = OdoP(n),
    f = OdoF(p),
    g = String(Math.min(p, 9999999)).padStart(7, "0"),
    ld = g.search(/[1-9]/);
  let d = "";
  for (let i = 0; i < 7; i++)
    d +=
      '<span class="odd' +
      (ld < 0 || i < ld ? " z" : "") +
      '"><i style="transform:translateY(-' +
      ((+g[i] * 100) / 11).toFixed(4) +
      '%)">' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => "<b>" + k + "</b>").join("") +
      "</i></span>" +
      (i === 0 || i === 3 ? '<span class="ods"></span>' : "");
  return (
    '<section class="odo" data-v="' +
    n +
    '" aria-label="' +
    a("Каждый подход на счету") +
    ": " +
    at(n) +
    '"><div class="odoh"><span>' +
    a("Каждый подход на счету") +
    '</span><span class="odog"><small>' +
    a("Цель") +
    "</small><b>" +
    at(1e6) +
    '</b></span></div><div class="odor" aria-hidden="true">' +
    d +
    '<span class="odu">' +
    a("подх.") +
    '</span></div><div class="odosc" aria-hidden="true"><i style="width:' +
    f.pc.toFixed(1) +
    '%"></i></div><div class="odof"><span>' +
    f.t +
    "</span>" +
    (w ? "<b>🔥 +" + at(w) + " " + a("на этой неделе") + "</b>" : "<b>" + a("Неделя ждёт 💪") + "</b>") +
    "</div></section>"
  );
}
function OdoU(e, v, q) {
  const g = String(Math.min(v, 9999999)).padStart(7, "0"),
    gp = String(Math.min(q, 9999999)).padStart(7, "0"),
    ld = g.search(/[1-9]/),
    f = OdoF(v);
  [...e.querySelectorAll(".odd")].forEach((x, i) => {
    const c = x.firstChild,
      d = +g[i];
    x.classList.toggle("z", ld < 0 || i < ld);
    if (g[i] === gp[i]) return;
    c.style.transition = "";
    if (d === 0 && gp[i] === "9") {
      c.style.transform = "translateY(-" + (1e3 / 11).toFixed(4) + "%)";
      setTimeout(() => {
        c.style.transition = "none";
        c.style.transform = "translateY(0)";
        c.offsetHeight;
        c.style.transition = "";
      }, 560);
    } else c.style.transform = "translateY(-" + ((d * 100) / 11).toFixed(4) + "%)";
  });
  const b = e.querySelector(".odosc i"),
    t = e.querySelector(".odof span");
  b && (b.style.width = f.pc.toFixed(1) + "%");
  t && (t.textContent = f.t);
}
function OdoK() {
  const e = w(".odo");
  if (!e || document.hidden || o.tab !== "train" || o.act) return;
  const n = +e.dataset.v;
  if (OdS >= n) {
    (clearInterval(OdT), (OdT = 0));
    return;
  }
  const q = OdS;
  OdS++;
  try {
    localStorage.setItem("tb_odo", OdS);
  } catch {}
  OdoU(e, OdS, q);
  OdS >= n && (clearInterval(OdT), (OdT = 0));
}
function HnG() {
  if (o.tab !== "train" || o.act) return;
  const e = w(".odo");
  if (e) {
    const v = +e.dataset.v;
    yo && (OdS = v);
    OdS == null && (OdS = v);
    try {
      localStorage.setItem("tb_odo", OdS);
    } catch {}
    OdS < v && !OdT && (OdT = setInterval(OdoK, 1e3));
  }
}
