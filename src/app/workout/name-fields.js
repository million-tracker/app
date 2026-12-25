function jd(t) {
  try {
    const k = t.value + "|" + t.clientWidth;
    if (t._jv === k && t.style.height) return;
    t.style.height = "auto";
    const h = t.scrollHeight;
    t.style.height = h ? h + 3 + "px" : "";
    t._jv = h ? k : "";
  } catch {}
}
const NMS =
  'input[data-lbf="0"],input#fn,input#pname,input#pwhoname,input#pnewex,input#newex,input#pcname,input#cln,input#clrn,input#clc,input#rcn,input#mcn,input#mcp,input#mwname:not([type=hidden]),input[id^=gcn_],input#gwho:not([type=hidden]),input#gsown,input[id^=gmn_],input#gmown,input#asown,input#shn,input#cexx,input#mcn2,input#wwname:not([type=hidden]),input#rnm:not([type=hidden]),input.cin';
function NmF() {
  try {
    document.querySelectorAll(NMS).forEach(i => {
      const t = document.createElement("textarea");
      for (const x of i.attributes) /^(value|type|list|inputmode)$/.test(x.name) || t.setAttribute(x.name, x.value);
      ((t.rows = 1), t.classList.add("nmf"), t.hasAttribute("enterkeyhint") || t.setAttribute("enterkeyhint", "done"), (t.value = i.value));
      const f = document.activeElement === i,
        a0 = i.selectionStart,
        a1 = i.selectionEnd;
      (i.replaceWith(t), jd(t));
      if (f) {
        t.focus();
        try {
          t.setSelectionRange(a0, a1);
        } catch {}
      }
    });
  } catch {}
}
try {
  new MutationObserver(NmF).observe(document.documentElement, { childList: !0, subtree: !0 });
} catch {}
document.addEventListener("beforeinput", t => {
  const e = t.target;
  e && e.classList && e.classList.contains("nmf") && /^insert(LineBreak|Paragraph)$/.test(t.inputType) && t.preventDefault();
});
document.addEventListener("input", t => {
  const e = t.target;
  if (!e || !e.classList || !e.classList.contains("nmf")) return;
  if (/[\r\n]/.test(e.value)) {
    const p = e.selectionStart;
    e.value = e.value.replace(/\r?\n/g, " ");
    try {
      e.setSelectionRange(p, p);
    } catch {}
  }
  const h0 = e.offsetHeight;
  jd(e);
  if (e.offsetHeight > h0 && document.activeElement === e && typeof fg == "function") {
    const k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--kb")) || 0;
    k > 80 && fg(e, k);
  }
});
function G0() {
  try {
    document.querySelectorAll("textarea.cin,textarea.nmf").forEach(t => {
      t.value && jd(t);
    });
  } catch {}
}
let G0q = 0;
try {
  new MutationObserver(m => {
    if (m.every(r => r.target.id === "misp")) return;
    G0q ||
      (G0q = requestAnimationFrame(() => {
        ((G0q = 0), G0());
      }));
  }).observe(document.documentElement, { childList: !0, subtree: !0 });
} catch {}
document.addEventListener("focusin", t => {
  const e = t.target;
  e && e.tagName === "TEXTAREA" && (e.classList.contains("cin") || e.classList.contains("nmf")) && jd(e);
});
(document.addEventListener("input", t => {
  const e = t.target;
  e && e.tagName === "TEXTAREA" && e.classList.contains("cin") && jd(e);
}),
  document.addEventListener("input", t => {
    const e = t.target;
    e &&
      e.classList &&
      (e.classList.contains("wsv") || e.classList.contains("win") || e.classList.contains("rin")) &&
      ((e.style.width = Math.max(1, String(e.value).length) + 0.9 + "ch"), e.classList.contains("wsv") && Ar(e));
  }));
let miSp = null;
function miFit(e) {
  const c = getComputedStyle(e);
  miSp ||
    ((miSp = document.createElement("span")),
    (miSp.id = "misp"),
    miSp.setAttribute("aria-hidden", "true"),
    (miSp.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre"),
    document.body.appendChild(miSp));
  miSp.style.font = c.font;
  miSp.style.fontVariantNumeric = c.fontVariantNumeric;
  miSp.style.letterSpacing = c.letterSpacing;
  const tx = e.value || e.placeholder || "0";
  miSp.textContent !== tx && (miSp.textContent = tx);
  const W = Math.max(8, Math.ceil(miSp.getBoundingClientRect().width) + 3) + "px";
  e.style.width !== W && (e.style.width = W);
  const d = e.parentElement;
  if (d) {
    d.classList.remove("mnu");
    d.scrollWidth > d.clientWidth + 1 && d.classList.add("mnu");
  }
}
function miAll() {
  document.querySelectorAll(".srow .mini input.mi[data-pf]").forEach(miFit);
}
document.addEventListener("input", t => {
  const e = t.target;
  if (!e || !e.classList || !e.classList.contains("mi") || !e.dataset.pf) return;
  e.dataset.pf === "r" && e.classList.toggle("rng", /\d\s*[-–—,.\/]\s*\d/.test(e.value));
  if (e.dataset.pf === "w") {
    const b = e.parentNode && e.parentNode.querySelector(".wlb");
    b && (b.textContent = WLb(e.value));
    PwP(e);
  }
  e.dataset.pf === "r" && PwP(e);
  miFit(e);
});
document.addEventListener("focusin", t => {
  const e = t.target;
  e && e.classList && e.classList.contains("mi") && (e.dataset.pf === "w" || e.dataset.pf === "r") && (e.dataset.lv = e.value);
});
function PwW(i, j) {
  const l = o.pe && o.pe.items[+i],
    r = l && l.s[+j];
  return !!r && !(r[2] > 0);
}
function PwP(e) {
  if (!o.pe || e.dataset.lv == null || !PwW(e.dataset.pi, e.dataset.pj)) return;
  const ov = e.dataset.lv,
    nv = e.value;
  e.dataset.lv = nv;
  if (ov === nv) return;
  const L = [...document.querySelectorAll('#sheetBody input.mi[data-pf="' + e.dataset.pf + '"][data-pi="' + e.dataset.pi + '"]')]
    .filter(x => +x.dataset.pj > +e.dataset.pj)
    .sort((x, y) => x.dataset.pj - y.dataset.pj);
  for (const x of L) {
    if (!PwW(x.dataset.pi, x.dataset.pj)) continue;
    if (x.value !== ov) break;
    x.value = nv;
    x.dataset.lv = nv;
    if (x.dataset.pf === "w") {
      const b = x.parentNode && x.parentNode.querySelector(".wlb");
      b && (b.textContent = WLb(nv));
    } else x.classList.toggle("rng", e.classList.contains("rng"));
    miFit(x);
  }
}
document.addEventListener(
  "change",
  t => {
    const e = t.target;
    if (!e || !e.classList || !e.classList.contains("mi") || e.dataset.pf !== "r") return;
    const m = String(e.value).match(/(\d+)\s*[-–—,.\/\s]+\s*(\d+)/);
    if (!m) return;
    const x = Math.min(+m[1], +m[2]),
      y = Math.max(+m[1], +m[2]);
    e.value = x === y ? String(x) : x + "–" + y;
    e.classList.toggle("rng", x !== y);
    PwP(e);
    miFit(e);
  },
  !0,
);
document.addEventListener("focusout", t => {
  const e = t.target;
  e &&
    e.classList &&
    e.classList.contains("mi") &&
    e.dataset.pf &&
    setTimeout(() => {
      if (!e.isConnected) return;
      e.dataset.pf === "r" && /\d\s*[-–—,.\/\s]+\s*\d/.test(e.value) && !/^\d+–\d+$/.test(e.value)
        ? e.dispatchEvent(new Event("change", { bubbles: !0 }))
        : miFit(e);
    }, 0);
});
let miQ = 0;
new MutationObserver(m => {
  if (m.every(r => r.target === miSp)) return;
  miQ ||
    (miQ = requestAnimationFrame(() => {
      miQ = 0;
      miAll();
    }));
}).observe(document.body, { childList: !0, subtree: !0 });
document.fonts && document.fonts.ready.then(miAll);
function q0() {
  const t = w("#pses"),
    e = w("#pdays");
  (t && t.value !== "" && (o._ps = Math.max(0, Math.round(+t.value) || 0)),
    e && e.value !== "" && (o._pdy = Math.max(1, Math.round(+e.value) || 1)));
  const n = w("#pdate"),
    s = w("#puntil");
  (n && n.value && (o._pd = n.value), s && s.value && o._puE && (o._pu = s.value));
}
(document.addEventListener("input", t => {
  const e = t.target;
  if (e && e.id === "csteps" && o._calc) {
    o._calc.steps = e.value.trim();
    const n = w("#steplv");
    (n && (n.outerHTML = pl(Object.assign({}, o._calc, { h: (w("#chgt") || {}).value || o._calc.h }))), e.classList.remove("ferr"));
  }
}),
  document.addEventListener("input", t => {
    const e = t.target;
    if (
      !(!e || !e.id) &&
      (e.id === "pses" && e.value !== "" && (o._ps = Math.max(0, Math.round(+e.value) || 0)),
      (e.id === "pdays" || (e.id === "pses" && !o._puE)) && e.value !== "")
    ) {
      const n = Math.max(1, Math.min(999, Math.round(+(w("#pdays") || {}).value) || 1));
      ((o._pdy = n), (o._puE = 0), (o._pu = null));
      const s = w("#pdate"),
        i = w("#puntil");
      i && (i.value = ZapTo(o._cln, (s && s.value) || mt(), n, +(w("#pses") || {}).value));
    }
  }),
  document.addEventListener("change", t => {
    const e = t.target;
    if (!(!e || !e.id)) {
      if (e.id === "puntil") {
        ((o._puE = 1), (o._pu = e.value));
        const n = w("#pdate"),
          s = w("#pdays");
        if (n && n.value && e.value) {
          const i = Math.round((z(e.value) - z(n.value)) / 864e5);
          i > 0 && ((o._pdy = i), s && (s.value = i));
        }
      }
      if (e.id === "pdate" && e.value)
        if (((o._pd = e.value), o._puE)) {
          const n = w("#puntil"),
            s = w("#pdays");
          if (n && n.value) {
            const i = Math.round((z(n.value) - z(e.value)) / 864e5);
            i > 0 && ((o._pdy = i), s && (s.value = i));
          }
        } else {
          const f = fa(o._cln),
            n = f.find(i => i.id === (o._pk || ((Fe(o._cln) || {}).pay || {}).pk)) || f[1] || f[0],
            s = w("#puntil");
          s && ((s.value = ZapTo(o._cln, e.value, o._pdy != null ? o._pdy : n.days, +(w("#pses") || {}).value)), (o._pu = s.value));
        }
    }
  }),
  document.addEventListener("change", t => {
    const e = t.target;
    e && e.classList && e.classList.contains("wsv") && Ar(e);
  }));
function Pd() {
  (Ps(), G0());
  try {
    let t;
    try {
      t = JSON.parse(localStorage.getItem("tb_hseen") || "[]");
    } catch {
      t = [];
    }
    const e = () => {
        try {
          localStorage.setItem("tb_hseen", JSON.stringify(t));
        } catch {}
      },
      n = di(),
      s = w("#view"),
      i = !w("#sheet").hidden;
    if (
      s &&
      ci[n] &&
      !i &&
      !gOn() &&
      !s.querySelector(".onbc") &&
      (t.includes(n) || (t.push(n), e(), n !== "food" && (o._ah = n)), o._ah === n && !s.querySelector("#helpbox"))
    ) {
      HbI(s, pi(n));
      const c = s.querySelector("#helpbox");
      c && (c.dataset.k = "t:" + n);
    }
    if (s && !i) {
      if (
        n === "home" &&
        vn().hv &&
        (t.includes("client") || t.includes("s:client") || (t.push("client"), e(), (o._ahc = 1)), o._ahc && !s.querySelector("#helpbox2"))
      ) {
        const c = s.querySelector("#helpbox"),
          p = pi("client").replace('id="helpbox"', 'id="helpbox2"').replace('data-x="x"', 'data-x="x2"');
        c ? c.insertAdjacentHTML("afterend", p) : HbI(s, p);
      }
    }
    o._ah && o._ah !== n && (o._ah = null);
    o._ahc && n !== "home" && (o._ahc = 0);
    const l = i && Jt ? Ld(Jt) : "",
      r = w("#sheetBody");
    let hd;
    try {
      hd = JSON.parse(localStorage.getItem("tb_hdis") || "[]");
    } catch {
      hd = [];
    }
    if (l && r && ci[l] && !hd.includes(l) && (t.includes("s:" + l) ? qn : (t.push("s:" + l), e(), 1)) && !r.querySelector("#helpbox")) {
      o._ahs = l;
      r.insertAdjacentHTML("afterbegin", pi(l, 1));
      const c = r.querySelector("#helpbox");
      c && (c.dataset.k = "s:" + l);
    }
    o._ahs && o._ahs !== l && (o._ahs = null);
  } catch {}
}
