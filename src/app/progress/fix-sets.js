/* edit the sets of one workout from Progress → exercise → "By workout" (owner 02.12). Own: o.hist; client report: coach's copy in o.reps; client diary (access snapshot): coach-only overlay o.cfx, applied while the client's sets are unchanged */ function CfxK(
  c,
  h,
) {
  return String(c || "").toLowerCase() + "|" + h[0] + "|" + (h[2] || "") + "|" + (h[1] || 0);
}
function CfxS(c, h) {
  const e = h[4] || [],
    X = o.cfx || {},
    K = CfxK(c, h);
  let fx = 0;
  const seen = new Set(),
    r = e.map(x => {
      const n = String(x[0] || "?");
      if (seen.has(n)) return X[K + "|" + n] && CfxM(e, n, X[K + "|" + n]) ? [x[0], []] : x;
      seen.add(n);
      const v = X[K + "|" + n];
      return v && CfxM(e, n, v) ? ((fx = 1), [x[0], v.v.map(q => q.slice())]) : x;
    });
  return { e: r, fx };
}
function CfxM(e, n, v) {
  return JSON.stringify(e.filter(x => String(x[0] || "?") === n).flatMap(x => (x[1] || []).map(q => [+q[0] || 0, +q[1] || 0]))) === v.f;
}
function CfxW() {
  try {
    const j = JSON.stringify(o.cfx || {});
    nt.set("cfx", j);
    localStorage.setItem("tb_cfxb", j);
    BkOw().cfx !== PjU() && localStorage.setItem("tb_bk_own", JSON.stringify({ ...BkOw(), cfx: PjU() }));
  } catch {}
}
/* merge a client's exercise into another one (owner 03.12): coach-only alias o.cfx._al[client][raw name] = target name, applied in To(); the client diary is not changed */ function AlM(
  c,
) {
  const m = o.cfx && o.cfx._al;
  return (m && m[String(c || "").toLowerCase()]) || null;
}
function AlN(c, n) {
  n = String(n || "?");
  const m = AlM(c);
  let i = 0;
  for (; m && Object.prototype.hasOwnProperty.call(m, n) && i < 9; i++) n = m[n];
  return n;
}
function AlR(e, c, n) {
  const L = (e || []).map(x => String(x[0] || "?"));
  return L.includes(n) ? n : L.find(x => AlN(c, x) === n) || L.find(x => NmK(AlN(c, x)) === NmK(n));
}
function PwKr(k) {
  k = String(k || "");
  if (k.startsWith("h:")) {
    const [, id, x] = k.split(":"),
      w = o.hist.find(z => z.id === id);
    if (!w) return null;
    const L = w.sets.filter(z => z[0] === +x && !z[3]);
    return { t: "h", w, n: o.ex[+x] || "?", d: w.s, v: L.map(z => [+z[1] || 0, +z[2] || 0]) };
  }
  const c = o.pwho || "",
    n = o.gex;
  if (!c || n == null) return null;
  if (k.startsWith("r:")) {
    const r = o.reps.find(z => z.id === k.slice(2) && I(Qt(z), c));
    if (!r) return null;
    const rn = AlR(r.e, c, n);
    if (!rn) return null;
    return {
      t: "r",
      r,
      c,
      n: rn,
      d: z(r.d).getTime() + 432e5,
      v: (r.e || []).filter(x => String(x[0] || "?") === rn).flatMap(x => (x[1] || []).map(q => [+q[0] || 0, +q[1] || 0])),
    };
  }
  if (k.startsWith("s:")) {
    const S = me(c),
      h = S && S.h && S.h[+k.slice(2)];
    if (!h || !Array.isArray(h[4])) return null;
    const F = CfxS(c, h),
      rn = AlR(F.e, c, n);
    if (!rn) return null;
    return {
      t: "s",
      h,
      c,
      n: rn,
      d: z(h[0]).getTime() + 432e5,
      v: F.e.filter(x => String(x[0] || "?") === rn).flatMap(x => (x[1] || []).map(q => [+q[0] || 0, +q[1] || 0])),
    };
  }
  return null;
}
function PwKv() {
  const D = o._pwk;
  if (!D) return "";
  const N = D.rows.filter(r => !r[2]).length;
  let h =
    '<div class="eyebrow">✎ ' +
    a("Исправить подходы") +
    '</div><h3 style="margin:4px 0 2px">' +
    y(D.n) +
    '</h3><p class="muted" style="margin:0 0 12px">' +
    R(D.d) +
    "</p>";
  h +=
    '<div class="stack pwkl">' +
    D.rows
      .map(
        (r, i) =>
          '<div class="pwkr' +
          (r[2] ? " del" : "") +
          '"><b class="pwkn">' +
          (i + 1) +
          '</b><label><input class="field" data-pwk="' +
          i +
          ':w" inputmode="decimal" value="' +
          Nr(r[0]) +
          '" placeholder="—"' +
          (r[2] ? " disabled" : "") +
          ' aria-label="' +
          a("Подход ") +
          (i + 1) +
          ", " +
          a("вес") +
          '"><small>' +
          Z() +
          '</small></label><span class="pwkx">×</span><label><input class="field" data-pwk="' +
          i +
          ':r" inputmode="numeric" value="' +
          (r[1] || "") +
          '"' +
          (r[2] ? " disabled" : "") +
          ' aria-label="' +
          a("Подход ") +
          (i + 1) +
          ", " +
          a("повторы") +
          '"><small>' +
          a("повт.") +
          "</small></label>" +
          (r[2]
            ? '<button class="sdel pwku" data-a="pwkdel" data-x="' + i + '" aria-label="' + a("Вернуть") + '">↺</button>'
            : '<button class="sdel" data-a="pwkdel" data-x="' +
              i +
              '" aria-label="' +
              a("Удалить подход") +
              " " +
              (i + 1) +
              '">×</button>') +
          "</div>",
      )
      .join("") +
    "</div>";
  N || (h += '<p class="kbnote" style="margin:12px 0 0">' + a("Все подходы удалены — упражнение пропадёт из этой тренировки.") + "</p>");
  h +=
    '<p class="muted" style="margin:12px 2px 0;font-size:13px">' +
    a(
      D.t === "h"
        ? "Графики, рекорды и веса следующих тренировок пересчитаются по исправленным данным."
        : "Исправление видите только вы: дневник клиента не изменится.",
    ) +
    "</p>";
  if (D.t !== "h") {
    const g = AlN(D.c, D.n);
    h +=
      g !== D.n
        ? '<p class="muted" style="margin:12px 2px 0;font-size:13px">' +
          a("Сейчас в статистике: ") +
          "<b>" +
          y(g) +
          '</b></p><button class="btn wide" style="margin-top:8px" data-a="pwkal">↺ ' +
          a("Вернуть отдельным упражнением") +
          "</button>"
        : '<button class="btn wide" style="margin-top:12px" data-a="pwkmv">⇄ ' + a("Объединить с другим упражнением") + "</button>";
  }
  return (
    h +
    '<button class="btn primary wide" style="margin-top:16px" data-a="pwksave">' +
    a("Сохранить") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Отмена") +
    "</button>"
  );
}
function PwKi() {
  const D = o._pwk;
  if (!D) return;
  document.querySelectorAll("#sheetBody input[data-pwk]").forEach(e => {
    const [i, f] = e.dataset.pwk.split(":"),
      r = D.rows[+i];
    if (!r || r[2]) return;
    let v = parseFloat(String(e.value).replace(",", "."));
    isFinite(v) || (v = 0);
    f === "w" ? (r[0] = Math.min(1e3, Math.max(0, Math.round(Jn(v) * 1e3) / 1e3))) : (r[1] = Math.min(200, Math.max(0, Math.round(v))));
  });
}
function PwKo(k) {
  const R = PwKr(k);
  if (!R || !R.v.length) return;
  ((o._pwk = { k, t: R.t, c: R.c, n: R.n, d: R.d, rows: R.v.map(r => [r[0], r[1], 0]) }), H(PwKv(), "pwk"));
}
function PwKs() {
  const D = o._pwk;
  if (!D) return;
  PwKi();
  const R = PwKr(D.k);
  if (!R) return (W(), A());
  const V = D.rows.filter(r => !r[2] && r[1] > 0).map(r => [Math.round(r[0] * 1e3) / 1e3, r[1]]);
  if (R.t === "h") {
    const L = R.w.sets.filter(z => z[0] === +D.k.split(":")[2] && !z[3]),
      dl = new Set();
    L.forEach((z, i) => {
      const r = D.rows[i];
      !r || r[2] || !(r[1] > 0) ? dl.add(z) : ((z[1] = Math.round(r[0] * 1e3) / 1e3), (z[2] = r[1]));
    });
    ((R.w.sets = R.w.sets.filter(z => !dl.has(z))), rs(R.w));
    try {
      typeof Es == "function" && Es(1);
    } catch {}
  } else {
    const ap = r => {
      let f = 0;
      for (const x of r.e || [])
        String(x[0] || "?") === D.n &&
          (f
            ? (x[1] = [])
            : ((x[1] = V.map((q, j) => {
                const o0 = (x[1] || [])[j];
                return Array.isArray(o0) && o0.length > 2 ? [q[0], q[1], ...o0.slice(2)] : q.slice();
              })),
              (f = 1)));
      An(r);
    };
    if (R.t === "r") ap(R.r);
    else {
      const K = CfxK(R.c, R.h) + "|" + D.n,
        F = JSON.stringify(R.h[4].filter(x => String(x[0] || "?") === D.n).flatMap(x => (x[1] || []).map(q => [+q[0] || 0, +q[1] || 0])));
      o.cfx = o.cfx || {};
      (JSON.stringify(V) === F ? delete o.cfx[K] : (o.cfx[K] = { f: F, v: V, at: Date.now() }), CfxW());
      const sk = "sh:" + R.h[0] + "|" + R.h[2] + "|" + R.h[1],
        r = o.reps.find(z => z.sk === sk && I(Qt(z), R.c));
      r && ap(r);
    }
  }
  ((o._pwk = null), k("ok"), W(), A(), tt(a("Сохранено")));
}
function HxS(e) {
  let c = e.parentElement;
  for (; c && c !== document.body; c = c.parentElement)
    if (c.scrollWidth > c.clientWidth + 1) {
      const v = getComputedStyle(c).overflowX;
      if (v === "auto" || v === "scroll") break;
    }
  if (!c || c === document.body || c.id === "pexpills") return null;
  const q = c.id ? "#" + c.id : c.classList[0] ? "." + c.classList[0] : "";
  if (!q) return null;
  return { q, c, i: [...document.querySelectorAll(q)].indexOf(c), l: c.scrollLeft };
}
function HxR(h) {
  const f = () => {
    const c = document.querySelectorAll(h.q)[h.i];
    if (!c || c === h.c || c.__hx) return;
    ((c.__hx = 1), (c.scrollLeft = h.l));
    const s = c.querySelector('[aria-pressed="true"],.on,.sel,.active');
    if (s) {
      const i = s.getBoundingClientRect().left - c.getBoundingClientRect().left + c.scrollLeft,
        l = i + s.offsetWidth;
      (i < c.scrollLeft + 8 || l > c.scrollLeft + c.clientWidth - 8) &&
        c.scrollTo({ left: Math.max(0, i - (c.clientWidth - s.offsetWidth) / 2), behavior: "smooth" });
    }
  };
  (f(), requestAnimationFrame(f), setTimeout(f, 60));
}
function Pr(t, e) {
  const n = w("#pexpills");
  if (!n) return;
  ((n.scrollLeft = t), e != null && window.scrollTo(0, e));
  const s = n.querySelector('[aria-pressed="true"]');
  if (s) {
    const i = s.offsetLeft - n.offsetLeft,
      l = i + s.offsetWidth;
    (i < n.scrollLeft + 8 || l > n.scrollLeft + n.clientWidth - 8) &&
      n.scrollTo({ left: Math.max(0, i - (n.clientWidth - s.offsetWidth) / 2), behavior: "smooth" });
  }
}
let Fr = 0;
document.addEventListener("input", t => {
  const e = t.target;
  !e ||
    e.id !== "pexq" ||
    ((o.pexq = e.value),
    clearTimeout(Fr),
    (Fr = setTimeout(() => {
      const n = window.scrollY,
        s = e.selectionStart;
      A();
      const i = w("#pexq");
      if (i) {
        i.focus();
        try {
          i.setSelectionRange(s, s);
        } catch {}
        window.MkSc && MkSc(i);
      }
      window.scrollTo(0, n);
    }, 180)));
});
