function xg(t) {
  const e = pn(t),
    n = document.querySelector('input.win[data-x="' + t + '"]') || w("#w"),
    s = document.querySelector('input.rin[data-x="' + t + '"]') || w("#r");
  if (n && +n.dataset.x === t) {
    const i = parseFloat(String(n.value).replace(",", "."));
    isFinite(i) && (e.w = Math.min(1e3, Math.max(0, Math.round(Jn(i) * 1e3) / 1e3)));
  }
  if (s && +s.dataset.x === t) {
    const i = parseInt(s.value, 10);
    isFinite(i) && (e.r = Math.min(200, Math.max(1, i)));
  }
  return e;
}
(() => {
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"),
    loc = () => (Q === "uk" ? "uk-UA" : Q === "en" ? "en-GB" : "ru-RU");
  let cur = null;
  const lab = i => {
    const b = i.nextElementSibling;
    if (b && b.classList.contains("dpk"))
      b.querySelector("span").textContent = i.value ? E(i.value) + " " + i.value.slice(0, 4) : a("Выберите дату");
  };
  const busy = i => {
    try {
      let who = null,
        ex = null;
      if (i.id === "pdate" && o.pe) {
        who = o.pe.who || "";
        ex = o.pe.id;
      } else if (i.id === "pswapd") {
        const p = o.plans.find(x => x.id === o._swap);
        p && ((who = p.who || ""), (ex = p.id));
      } else return new Set();
      return new Set(o.plans.filter(p => p.id !== ex && !p.done && (who ? I(p.who, who) : !p.who)).map(p => p.date));
    } catch {
      return new Set();
    }
  };
  const draw = () => {
    const { i, y, m } = cur,
      ov = document.getElementById("dpov");
    if (!ov) return;
    const f = new Date(y, m, 1),
      st = (f.getDay() + 6) % 7,
      n = new Date(y, m + 1, 0).getDate(),
      td = iso(new Date()),
      mn = i.min || "",
      mx = i.max || "",
      bs = busy(i);
    let h =
      '<div class="dpc" role="dialog"><div class="dph"><button class="dpn" data-dp="-1" aria-label="‹">‹</button><b>' +
      f.toLocaleString(loc(), { month: "long", year: "numeric" }).replace(/^./, c => c.toUpperCase()) +
      '</b><button class="dpn" data-dp="1" aria-label="›">›</button></div><div class="dpg">';
    for (let k = 0; k < 7; k++) h += "<i>" + new Date(2024, 0, 1 + k).toLocaleString(loc(), { weekday: "short" }).replace(".", "") + "</i>";
    for (let k = 0; k < st; k++) h += "<span></span>";
    for (let d = 1; d <= n; d++) {
      const v = iso(new Date(y, m, d)),
        off = (mn && v < mn) || (mx && v > mx);
      h +=
        '<button class="dpd' +
        (v === td ? " td" : "") +
        (v === i.value ? " sel" : "") +
        (bs.has(v) ? " bz" : "") +
        '" data-dv="' +
        v +
        '"' +
        (off ? " disabled" : "") +
        ">" +
        d +
        "</button>";
    }
    h +=
      "</div>" +
      (bs.size ? '<p class="dpl"><i></i>' + a("уже есть план") + "</p>" : "") +
      '<div class="dpf"><button data-dv="' +
      td +
      '"' +
      ((mn && td < mn) || (mx && td > mx) ? " disabled" : "") +
      ">" +
      a("Сегодня") +
      '</button><button data-dx="1">' +
      a("Готово") +
      "</button></div></div>";
    ov.innerHTML = h;
  };
  const close = () => {
    const ov = document.getElementById("dpov");
    ov && ov.remove();
    cur = null;
  };
  const open = i => {
    const v = i.value || iso(new Date()),
      d = new Date(v + "T12:00");
    cur = { i, y: d.getFullYear(), m: d.getMonth() };
    let ov = document.getElementById("dpov");
    ov || ((ov = document.createElement("div")), (ov.id = "dpov"), document.body.appendChild(ov));
    draw();
    try {
      k("light");
    } catch {}
  };
  const pick = v => {
    const i = cur && cur.i;
    if (!i) return;
    i.value = v;
    lab(i);
    i.dispatchEvent(new Event("input", { bubbles: !0 }));
    i.dispatchEvent(new Event("change", { bubbles: !0 }));
    close();
  };
  document.addEventListener(
    "click",
    e => {
      const ov = e.target.closest && e.target.closest("#dpov");
      if (ov) {
        e.stopPropagation();
        e.preventDefault();
        const t = e.target.closest("button");
        if (e.target === ov) return close();
        if (!t || t.disabled) return;
        if (t.dataset.dp) {
          cur.m += +t.dataset.dp;
          (cur.m < 0 && ((cur.m = 11), cur.y--), cur.m > 11 && ((cur.m = 0), cur.y++));
          draw();
        } else t.dataset.dv ? pick(t.dataset.dv) : t.dataset.dx && close();
        return;
      }
      const b = e.target.closest && e.target.closest(".dpk");
      if (b) {
        e.stopPropagation();
        e.preventDefault();
        const i = b.previousElementSibling;
        i && i.type === "date" && open(i);
      }
    },
    !0,
  );
  const wrap = () => {
    document.querySelectorAll('input[type="date"]:not([data-dpk])').forEach(i => {
      i.dataset.dpk = 1;
      i.classList.add("dpi");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dpk" + (i.classList.contains("field") ? " field" : "");
      b.innerHTML =
        '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
      i.after(b);
      lab(i);
    });
  };
  new MutationObserver(wrap).observe(document.documentElement, { childList: !0, subtree: !0 });
  document.addEventListener("DOMContentLoaded", wrap);
  setTimeout(wrap, 0);
})();
function LWd(who) {
  const td = mt(),
    fr = q(dt(new Date(), -7)),
    L = [],
    fw = v => at(WR(v)),
    ss = x => x.map(([w, r]) => (+w > 0 ? fw(w) + "×" : "") + r).join(", ");
  try {
    if (who) {
      for (const r of o.reps)
        if (I(Qt(r), who) && r.d >= fr && r.d <= td && Array.isArray(r.e)) {
          const ex = r.e
            .filter(e => (e[1] || []).length)
            .map(e => ({
              n: e[0],
              s: (e[1] || []).map(z => [+z[0] || 0, +z[1] || 0]),
              p: Array.isArray(e[2]) ? e[2].map(z => [+z[0] || 0, +z[1] || 0]) : null,
            }));
          ex.length && L.push({ k: "r:" + r.id, d: r.d, n: r.n || "", ex });
        }
    } else {
      for (const h of o.hist) {
        const d = q(new Date(h.s));
        if (d < fr || d > td || !Array.isArray(h.sets)) continue;
        const ex = [...Qn(h.sets).entries()]
          .map(([x, b]) => ({ n: o.ex[x] || "?", s: b.map(z => [+z[1] || 0, +z[2] || 0, z[3] === 2 ? 2 : z[3] ? 1 : 0]) }))
          .filter(e => e.s.length);
        ex.length && L.push({ k: "h:" + h.id, d, n: h.pname || "", ex });
      }
    }
  } catch {}
  L.sort((x, y) => (x.d < y.d ? 1 : -1));
  return { L, ss };
}
document.addEventListener(
  "toggle",
  e => {
    e.target && e.target.classList && e.target.classList.contains("lwk") && (o._lwo = e.target.open);
  },
  !0,
);
function LWk(who, gen) {
  const { L, ss } = LWd(who);
  if (!L.length) return "";
  let D = [];
  try {
    D = gen && o.gen ? Je(o.gen) : [];
  } catch {}
  const TK = w =>
      D.some(d => {
        let it = [];
        try {
          it = Ms(d) || [];
        } catch {}
        if (it.some(i => i.src && i.src.d === w.d)) return !0;
        const nm = new Set(it.map(i => ExK(o.ex[i.x] || "")));
        return w.ex.length > 0 && w.ex.every(e => nm.has(ExK(e.n)));
      }),
    ALL = gen && L.every(TK);
  let h =
    '<details class="lwk"' +
    (o._lwo ? " open" : "") +
    "><summary><span>📅 " +
    a("Прошлая неделя") +
    "</span><small>" +
    TrN(L.length) +
    " · " +
    a("план и результат") +
    '</small></summary><p class="lwn">' +
    (gen
      ? who
        ? a("Что клиент сделал за 7 дней. Веса из этих тренировок уже подставлены в упражнения программы.")
        : a("Что вы сделали за 7 дней. Веса из этих тренировок уже подставлены в упражнения программы.")
      : who
        ? a("Что клиент сделал за 7 дней. «Взять за основу» — перенесёт его реальные веса и повторы в этот план.")
        : gen
          ? a("Что вы сделали за 7 дней. «Взять за основу» — тренировка с вашими реальными весами станет одной из тренировок программы.")
          : a("Что вы сделали за 7 дней. «Взять за основу» — перенесёт ваши реальные веса и повторы в этот план.")) +
    "</p>" +
    (gen && L.length > 1
      ? ALL
        ? '<div class="lwall">✓ ' + a("Вся неделя уже в программе") + "</div>"
        : '<button class="btn primary wide" style="margin:0 0 10px" data-a="lwuse" data-x="g|all">' +
          a("Взять всю неделю") +
          " · " +
          TrN(L.length) +
          "</button>"
      : "");
  for (const w of L) {
    h +=
      '<div class="lwi"><div class="lwh"><button class="lwt" data-a="lwtog"><b>' +
      E(w.d) +
      (w.n ? " · " + y(w.n) : "") +
      "</b><small>" +
      w.ex.length +
      " " +
      a("упр.") +
      " <i>▾</i></small></button>" +
      (gen && TK(w)
        ? '<span class="lwok">✓ ' + a("Взято за основу") + "</span>"
        : '<button class="btn" data-a="lwuse" data-x="' + (gen ? "g|" : "p|") + y(w.k) + '">' + a("Взять за основу") + "</button>") +
      "</div><ul>" +
      w.ex
        .map(
          e => "<li><span>" + y(e.n) + "</span><em>" + (e.p ? "<s>" + ss(e.p) + "</s> → " : "") + ss(e.s.filter(z => !z[2])) + "</em></li>",
        )
        .join("") +
      "</ul></div>";
  }
  return h + "</details>";
}
function MgOf(n) {
  n = String(n || "").toLowerCase();
  const R = [
    ["calf", /литк|икр|носк|calf/],
    ["abs", /прес|пресс|скруч|планк|crunch|plank|\babs\b/],
    ["sh", /підборід|подбород|upright|face pull|задн\w* дельт|rear delt/],
    ["quad", /присід|присед|жим ногами|жим ніг|розгинання ніг|разгибание ног|випад|выпад|гакк|hack|squat|leg press|leg extension|lunge/],
    ["ham", /біцепс стегн|бицепс бедр|згинання ніг|сгибание ног|румун|станов|\bleg curl|hamstring|\brdl\b/],
    ["glute", /сідни|ягодич|міст|мост|відведен|отведен|абдук|розведення ніг|разведение ног|thrust|glute|kick|abduct/],
    ["tri", /трицепс|розгинання рук|разгибание рук|француз|triceps|pushdown|skull|брус|dips/],
    ["bi", /біцепс|бицепс|згинання рук|сгибание рук|молот|biceps|\bcurl/],
    ["back", /тяга|тягa|пулов|pullover|row|pull|підтяг|подтяг|спин|\bback\b|гіпер|гипер|\blat\b/],
    ["sh", /плеч|мах|дельт|армійськ|армейск|арнольд|shoulder|lateral|overhead|military|\bohp\b|seated dumbbell press/],
    ["chest", /жим|груд|зведення рук|сведение рук|розведення гантел|разведение гантел|пек|bench|fly|chest|віджим|отжим|push/],
  ];
  for (const [k, r] of R) if (r.test(n)) return k;
  return null;
}
function MgL(items) {
  const S = new Set(items.map(i => MgOf(o.ex[i.x])).filter(Boolean));
  return bc.filter(c => S.has(c));
}
function HWs(who, x) {
  try {
    const t = who ? { who, name: "" } : { name: "" },
      n = Ir(t, x);
    if (!n) return null;
    let s = null,
      d = "";
    if (n.w) {
      const i = n.w.sets.filter(l => l[0] === x && !l[3] && l[1] > 0);
      i.length &&
        ((s = n.w.sets
          .filter(l => l[0] === x && !l[3])
          .slice(0, 8)
          .map(l => (l[2] ? [l[1], l[2]] : [l[1], l[2]]))),
        (d = q(new Date(n.w.s))));
    } else if (n.e) {
      const i = (n.e[1] || []).filter(l => +l[0] > 0);
      i.length && ((s = (n.e[1] || []).slice(0, 8).map(l => [+l[0] || 0, +l[1] || 10])), (d = n.r.d));
    }
    return s ? { s, d } : null;
  } catch {
    return null;
  }
}
function GmJ(j) {
  const f = () => {
    const P = w(".panel"),
      C = document.querySelectorAll("#sheetBody .pitem")[j];
    if (!P || !C) return null;
    P.scrollTop += C.getBoundingClientRect().top - P.getBoundingClientRect().top - 64;
    return C;
  };
  const C = f();
  requestAnimationFrame(f);
  if (!C) return;
  const W = [...C.querySelectorAll('input.mi[data-pf="w"]')];
  W.length &&
    !W.some(i => +String(i.value).replace(",", ".") > 0) &&
    setTimeout(() => {
      f();
      W[0].focus();
    }, 120);
}
function BwS(t, xi, S) {
  try {
    const nm = String(o.ex[xi] || "").toLowerCase(),
      k = Object.keys(xs).find(k => xs[k].some(n => String(n).toLowerCase() === nm));
    if (!k || ["pu", "pull", "pl", "ab", "llr", "gbr", "kickh", "abdh"].includes(k) || HmX.has(k)) return null;
    const e = gl(t),
      lr = gTW(k, t, e);
    if (!(lr > 0)) return null;
    const U = DBK.has(k) && !qt() ? 1 : Dn();
    return (
      S || [
        [0, 10],
        [0, 10],
        [0, 10],
      ]
    ).map(z => {
      let w = Math.max(U, Math.round((lr * (Yu[+z[1]] || 0.65)) / U) * U);
      GBB.has(k) && w < 20 && (w = 20);
      return [w, +z[1] || 10];
    });
  } catch {
    return null;
  }
}
async function ClMs(who, ch) {
  try {
    await Gn();
    const V = { w: ["bw", 30, 300], h: ["hgt", 100, 230], age: ["age", 10, 99] },
      td = q(new Date()),
      K = Object.keys(rt).find(l => I(l, who)) || who,
      R = (rt[K] = Array.isArray(rt[K]) ? rt[K] : []);
    let r = R.find(x => x[0] === td),
      c = 0;
    for (const k in ch) {
      const v = V[k];
      if (!v) continue;
      let u = parseFloat(String(ch[k] ?? "").replace(",", "."));
      if (!(u >= v[1] && u <= v[2])) continue;
      u = k === "age" ? Math.round(u) : Math.round(u * 10) / 10;
      const L = R.filter(x => x[aa(v[0])] > 0).pop();
      if (L && L[aa(v[0])] === u) continue;
      r || ((r = [td, ...Qe.map(() => 0)]), R.push(r));
      ((r[aa(v[0])] = u), (c = 1));
    }
    c && (R.sort((x, y) => (x[0] < y[0] ? -1 : 1)), (rt[K] = R.slice(-60)), js());
  } catch (e) {
    ErB(e);
  }
}
function AuN(n) {
  try {
    return Object.values(Ua).some(v => v[0].includes(n));
  } catch {
    return !1;
  }
}
function AutoW(t) {
  if (!t || t.mode !== "man") return;
  const who = String(t.who || "").trim(),
    cm = t.who != null;
  for (const D of Je(t)) {
    const L = Ms(D),
      G0 = L.length ? MgL(L) : [],
      au = !cm && (!D.n || D.n === D._an || AuN(D.n));
    if (G0.length) {
      const cur = Array.isArray(D.mg) ? D.mg : [];
      Array.isArray(D.mgx) || (D.mgx = D.mgm ? cur.filter(c => !G0.includes(c)) : []);
      const G = bc.filter(c => G0.includes(c) || D.mgx.includes(c));
      cur.join() !== G.join() && (D.mg = G);
    }
    if (au && Array.isArray(D.mg) && D.mg.length) {
      const r = D.mg
        .filter(c => Cn[c])
        .map(c => Cn[c][0][bn[Q] ?? 0])
        .join(" · ");
      r && ((D.n = r), (D._an = r));
    }
  }
  for (const D of Je(t))
    for (const it of Ms(D)) {
      if (cm || !it.s || it.s.some(z => +z[0] > 0)) continue;
      if (!it.aw) {
        it.aw = 1;
        const h = HWs(who, it.x);
        if (h) {
          ((it.s = h.s), (it.src = { d: h.d }));
          continue;
        }
      }
      if (!it.bwd && !cm) {
        const bw = BwS(t, it.x, it.s);
        bw && ((it.s = bw), (it.bwd = 1));
      }
    }
}
(() => {
  const NOTE = e => e && e.matches("p.muted,p.gnote,span.gnote,.gnote,small.muted,.wdnote") && !e.matches(".gmdh");
  const SKIP = ".plan,.pct,.gcard,.gtile,.mgs,.lwk,.helpbox,.kbnote,.ccard,.card,.meal,.fcard,#dpov,.glock,.clcard,.cmenu,.sheetcard";
  const FLOW = e =>
    e && (e.id === "sheetBody" || e.matches("#sheetBody>.stack,.gset-b,#sheetBody>div:not([class]),main,main>section,.page,#app>section"));
  const run = () => {
      run1();
      document.querySelectorAll("#sheetBody p.muted").forEach(n => {
        if (!NOTE(n) || !FLOW(n.parentElement)) return;
        const x = n.nextElementSibling;
        x && x.matches(".gtile,.pct") && !x.querySelector(":scope>.gpre") && (n.classList.add("gpre"), x.prepend(n));
      });
    },
    run1 = () => {
      document.querySelectorAll(".glbl").forEach(l => {
        if (l.closest(".gtile")) return;
        let P = l.parentElement;
        if (!P) return;
        if (P.closest(SKIP) && !FLOW(P)) return;
        if (FLOW(P)) {
          const T = document.createElement("div");
          T.className = "gtile";
          P.insertBefore(T, l);
          let n = l;
          do {
            const x = n.nextElementSibling;
            T.appendChild(n);
            n = x;
          } while (
            n &&
            !n.matches(".glbl,h2,h3,.plan,.pct,.stack,.gtile,.btn.primary.wide,.mybtns,.lwk,.kbnote,.gcard,.mgs") &&
            !(n.tagName === "P" && !NOTE(n)) &&
            !(NOTE(n) && n.nextElementSibling && n.nextElementSibling.matches(".pct,.plan,.gcard,.stack"))
          );
          return;
        }
        const Q = P.parentElement;
        if (!FLOW(Q) || P.matches(SKIP)) return;
        P.classList.add("gtile");
        let n = P.nextElementSibling;
        for (; NOTE(n) && !(n.nextElementSibling && n.nextElementSibling.matches(".pct,.plan,.gcard,.stack"));) {
          const x = n.nextElementSibling;
          P.appendChild(n);
          n = x;
        }
      });
    };
  let q = 0;
  new MutationObserver(() => {
    q ||
      (q = requestAnimationFrame(() => {
        q = 0;
        try {
          run();
        } catch {}
      }));
  }).observe(document.documentElement, { childList: !0, subtree: !0 });
})();
(() => {
  const cv = document.createElement("canvas").getContext("2d"),
    tw = (t, el) => {
      const c = getComputedStyle(el);
      cv.font = c.fontStyle + " " + c.fontWeight + " " + c.fontSize + " " + c.fontFamily;
      return cv.measureText(t).width;
    };
  const ph = i => {
    if (i.dataset.mq || i.type === "hidden" || !i.offsetParent) return;
    const t = i.getAttribute("placeholder");
    if (!t) return;
    const c = getComputedStyle(i),
      avail = i.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    if (avail <= 20 || tw(t, i) <= avail + 1) return;
    i.dataset.mq = t;
    i.setAttribute("placeholder", "");
    const w = document.createElement("span");
    w.className = "mqw";
    w.style.flex = c.flex;
    w.style.gridColumn = c.gridColumn;
    w.style.width = c.display === "block" && !/flex|grid/.test(getComputedStyle(i.parentElement).display) ? "100%" : "";
    i.before(w);
    w.appendChild(i);
    const o = document.createElement("span");
    o.className = "mqo";
    o.style.left = c.paddingLeft;
    o.style.right = c.paddingRight;
    o.style.font = c.font;
    o.innerHTML = "<i></i>";
    const s = o.firstChild;
    s.textContent = t;
    w.appendChild(o);
    const d = Math.max(tw(t, i) - avail, s.getBoundingClientRect().width - o.clientWidth);
    s.style.setProperty("--mq", -(d + 24) + "px");
    s.style.animationDuration = Math.max(5, (d + 24) / 18 + 3) + "s";
    const u = () => {
      o.style.display = i.value || document.activeElement === i ? "none" : "";
    };
    i.addEventListener("input", u);
    i.addEventListener("focus", u);
    i.addEventListener("blur", u);
    u();
  };
  const tx = e => {
    if (e.dataset.mq || e.children.length || !e.offsetParent) return;
    const c = getComputedStyle(e);
    if (c.whiteSpace !== "nowrap" || (c.overflow === "visible" && c.textOverflow !== "ellipsis")) return;
    const d = e.scrollWidth - e.clientWidth;
    if (d <= 2) return;
    e.dataset.mq = 1;
    const t = e.textContent;
    e.textContent = "";
    const s = document.createElement("i");
    s.className = "mqt";
    s.textContent = t;
    s.style.setProperty("--mq", -(d + 8) + "px");
    s.style.animationDuration = Math.max(5, (d + 8) / 18 + 3) + "s";
    e.style.textOverflow = "clip";
    e.appendChild(s);
  };
  let q = 0;
  const run = () => {
    q = 0;
    try {
      document
        .querySelectorAll("input[placeholder]:not([data-mq]),textarea[placeholder]:not([data-mq])")
        .forEach(i => i.tagName === "INPUT" && ph(i));
      document.querySelectorAll("#sheetBody *:not([data-mq]),main *:not([data-mq])").forEach(e => {
        e.children.length || e.tagName === "INPUT" || e.tagName === "I" || tx(e);
      });
    } catch {}
  };
  new MutationObserver(() => {
    q || (q = setTimeout(run, 120));
  }).observe(document.documentElement, { childList: !0, subtree: !0 });
  addEventListener("resize", () => {
    q || (q = setTimeout(run, 200));
  });
})();
function CalMv(t, e) {
  if (!t || !e || e === t.date) return;
  const n = o.plans.find(i => i.id !== t.id && !i.done && i.st !== "done" && i.date === e && (t.who ? I(i.who, t.who) : !i.who)),
    s0 = t.date;
  (PMv(t, e), n && PMv(n, s0), t.who && delete t.cmf, n && n.who && delete n.cmf, (t.date = e), n && (n.date = s0));
  let re = !1;
  [t, n].forEach(l => {
    l && l.who && l.sent && ((l.chg = Date.now()), (re = re || !(l.sid || l.wsid)), setTimeout(() => Qs(l), 50));
  });
  (o.plans.sort((i, l) => (i.date < l.date ? -1 : 1)), jt(), k("ok"));
  o.tab === "hist" && !Jt && (o.mSel = e);
  A();
  if (Jt === "clcard" && o._cln) {
    const pn = w(".panel"),
      sc = pn ? pn.scrollTop : 0;
    H(sn(o._cln), "clcard");
    const p2 = w(".panel");
    p2 && (p2.scrollTop = sc);
  }
  tt((n ? a("Тренировки поменялись местами") : a("Тренировка перенесена")) + " · " + E(e) + (re ? a(" · отправьте клиенту заново") : ""));
}
const CDRG = (() => {
  let P = null,
    supp = 0;
  const mov = p => p && !p.done && p.st !== "done";
  const src = c => {
    const d = c.dataset.d,
      A_ = c.dataset.a;
    if (!d) return null;
    if (A_ === "pview") {
      const p = o.plans.find(x => x.id === c.dataset.x);
      return mov(p) ? p : null;
    }
    let f;
    if (A_ === "cday" && c.closest("#hcal")) {
      if (o.hf === "me") f = x => !x.who;
      else if (String(o.hf).startsWith("c:")) {
        const cn = o.hf.slice(2);
        f = x => x.who && I(x.who, cn);
      } else return null;
    } else if (A_ === "hday") f = x => !x.who;
    else return null;
    return o.plans.find(x => x.date === d && f(x) && mov(x)) || null;
  };
  const nm = p =>
    String(p.name || a("Тренировка"))
      .replace(/^(Тиж\.|Нед\.|Wk) \d+ · /, "")
      .slice(0, 24);
  const clr = () => document.querySelectorAll(".cdtgt,.cdno").forEach(x => x.classList.remove("cdtgt", "cdno"));
  const stop = () => {
    if (!P) return;
    try {
      P.pd && P.pd[0].removeEventListener("touchmove", P.pd[1]);
    } catch {}
    try {
      document.body.hasPointerCapture && document.body.hasPointerCapture(P.id) && document.body.releasePointerCapture(P.id);
    } catch {}
    clearTimeout(P.t);
    clearTimeout(P.nt);
    clearInterval(P.ai);
    DGH();
    const Q = P;
    P = null;
    if (!Q.on) return;
    supp = Date.now() + 500;
    Q.g && Q.g.remove();
    clr();
    document.querySelectorAll(".cdsrc").forEach(x => x.classList.remove("cdsrc"));
    document.documentElement.classList.remove("cdging");
    try {
      w("#sheet").hidden && B && B.enableVerticalSwipes && B.enableVerticalSwipes();
    } catch {}
    return Q;
  };
  const tgt = (x, y) => {
    const e = document.elementFromPoint(x, y);
    return e && e.closest ? e.closest(".mgrid .mday[data-d]") : null;
  };
  document.addEventListener(
    "pointerdown",
    e => {
      if (P || e.button > 0) return;
      const c = e.target.closest && e.target.closest(".mgrid .mday[data-d]");
      if (!c) return;
      const p = src(c);
      if (!p) return;
      P = { p, x0: e.clientX, y0: e.clientY, id: e.pointerId, on: !1, d: c.dataset.d, sc: c.closest(".panel") };
      const pd = ev => {
        P && P.on && ev.cancelable && ev.preventDefault();
      };
      c.addEventListener("touchmove", pd, { passive: !1 });
      P.pd = [c, pd];
      DGH(c);
      P.t = setTimeout(() => {
        if (!P) return;
        DGH();
        P.on = !0;
        try {
          document.body.setPointerCapture(P.id);
        } catch {}
        const cc = document.querySelector('.mgrid .mday[data-d="' + P.d + '"]');
        cc && cc.classList.add("cdsrc");
        document.documentElement.classList.add("cdging");
        const g = document.createElement("div");
        g.className = "cdghost";
        g.textContent = nm(P.p);
        document.body.appendChild(g);
        P.g = g;
        g.style.transform = "translate(" + (P.x0 - g.offsetWidth / 2) + "px," + (P.y0 - 64) + "px)";
        k("medium");
        try {
          B && B.disableVerticalSwipes && B.disableVerticalSwipes();
        } catch {}
        try {
          getSelection().removeAllRanges();
        } catch {}
      }, HOLDMS);
    },
    !0,
  );
  document.addEventListener(
    "pointermove",
    e => {
      if (!P || e.pointerId !== P.id) return;
      if (!P.on) {
        Math.hypot(e.clientX - P.x0, e.clientY - P.y0) > 10 && stop();
        return;
      }
      const g = P.g;
      g && (g.style.transform = "translate(" + (e.clientX - g.offsetWidth / 2) + "px," + (e.clientY - 64) + "px)");
      const c = tgt(e.clientX, e.clientY),
        d = c && c.dataset.d;
      if (d !== P.hov) {
        clr();
        P.hov = d;
        if (c && d !== P.p.date) {
          const bad = d < mt();
          c.classList.add(bad ? "cdno" : "cdtgt");
          bad || k("light");
        }
      }
      ((P.lx = e.clientX), (P.ly = e.clientY));
      {
        const sc = P.sc,
          Hh = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight },
          dir = e.clientY < Hh.top + 56 ? -1 : e.clientY > Hh.bottom - 56 ? 1 : 0;
        P.dir = dir;
        dir &&
          !P.ai &&
          (P.ai = setInterval(() => {
            if (!P || !P.dir) {
              P && (clearInterval(P.ai), (P.ai = 0));
              return;
            }
            (P.sc || window).scrollBy(0, P.dir * 12);
            const c2 = tgt(P.lx, P.ly),
              d2 = c2 && c2.dataset.d;
            d2 !== P.hov && (clr(), (P.hov = d2), c2 && d2 !== P.p.date && c2.classList.add(d2 < mt() ? "cdno" : "cdtgt"));
          }, 16));
      }
      const el = document.elementFromPoint(e.clientX, e.clientY),
        nb = el && el.closest && el.closest('[data-a="mnav"],[data-a="clcm"]');
      if (nb !== P.nb) {
        clearTimeout(P.nt);
        P.nb = nb;
        nb &&
          (P.nt = setTimeout(function rep() {
            if (!P || P.nb !== nb || !nb.isConnected) return;
            const A_ = nb.dataset.a,
              X = nb.dataset.x;
            try {
              G[A_](X);
            } catch {}
            k("light");
            const n2 = document.querySelector('[data-a="' + A_ + '"][data-x="' + X + '"]');
            P.nb = n2;
            n2 && (P.nt = setTimeout(rep, 900));
          }, 650));
      }
    },
    { passive: !0 },
  );
  const up = e => {
    if (!P || e.pointerId !== P.id) return;
    const hov = P.on && P.hov,
      p = P.p,
      Q = stop();
    if (!Q) return;
    if (hov && hov !== p.date && hov >= mt()) CalMv(p, hov);
    else Q.on && hov && hov < mt() && tt(a("В прошлое перенести нельзя"));
  };
  document.addEventListener("pointerup", up, !0);
  document.addEventListener(
    "pointercancel",
    e => {
      P && e.pointerId === P.id && stop();
    },
    !0,
  );
  document.addEventListener(
    "touchmove",
    e => {
      P && P.on && e.cancelable && e.preventDefault();
    },
    { passive: !1 },
  );
  document.addEventListener(
    "contextmenu",
    e => {
      P && e.preventDefault();
    },
    !0,
  );
  document.addEventListener(
    "click",
    e => {
      Date.now() < supp && (e.stopPropagation(), e.preventDefault());
    },
    !0,
  );
  return { src };
})();
const HOLDMS = 1300;
function DGH(el) {
  document.querySelectorAll(".dghold").forEach(x => x.classList.remove("dghold"));
  el && el.classList.add("dghold");
}
function GF() {
  try {
    return localStorage.getItem("tb_gmfold") === "1";
  } catch {
    return !1;
  }
}
function FROOT(b) {
  return b.closest("#sheetBody") || document.getElementById("view") || b.closest("main") || document.body;
}
function FSET(box, sel, root) {
  const h = [];
  box.querySelectorAll(":scope>*").forEach(x => x.matches(sel) || h.push(x));
  let top = box;
  for (let e = box; e && e !== root && e.parentElement; e = e.parentElement) {
    top = e;
    [...e.parentElement.children].forEach(c => c !== e && c.nodeName !== "SCRIPT" && c.nodeName !== "STYLE" && h.push(c));
  }
  const n = [];
  box
    .querySelectorAll(":scope>*")
    .forEach(
      it =>
        it.matches(sel) &&
        [...it.children].forEach((c, j) => (sel.startsWith(".plan.gmday") ? !c.matches(".eyebrow,input,.mqw") : j > 0) && n.push(c)),
    );
  return { h, top, n };
}
function FVIS(L) {
  const H = innerHeight;
  return L.filter(x => {
    const r = x.getBoundingClientRect();
    return r.height > 0 && r.bottom > -40 && r.top < H + 40;
  });
}
function FLY(L, out, cy) {
  const W = innerWidth,
    rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return L.map((x, i) => {
    const r = x.getBoundingClientRect(),
      m = r.top + r.height / 2,
      s = (m < cy ? -1 : 1) * (i % 2 ? 1 : -1),
      vy = Math.max(-160, Math.min(160, (m - cy) * 0.35)),
      K = [
        { transform: "none", opacity: 1 },
        { transform: "translate(" + s * W * 1.05 + "px," + vy + "px) rotate(" + s * 7 + "deg) scale(.92)", opacity: 0 },
      ];
    out || K.reverse();
    try {
      return x.animate(K, {
        duration: rm ? 1 : out ? 260 : 380,
        delay: rm || out ? 0 : Math.min(i, 10) * 22,
        easing: out ? "cubic-bezier(.55,0,.8,.2)" : "cubic-bezier(.16,.9,.25,1)",
        fill: out ? "forwards" : "backwards",
      });
    } catch {
      return null;
    }
  }).filter(Boolean);
}
function FSCR(sc) {
  return sc && sc.isConnected ? sc : null;
}
function FOC(P) {
  const R = document.documentElement,
    box = P.box,
    root = FROOT(box);
  R.classList.add("dgfoc");
  P.root = root;
  const { h, top, n } = FSET(box, P.cfg.sel, root);
  P.fan = FLY(FVIS(h.concat(n)), 1, P.cy);
  P.foc = 1;
  setTimeout(() => {
    if (!P.on || P.foc !== 1) return;
    P.foc = 2;
    const t0 = top.getBoundingClientRect().top;
    R.classList.add("dgf2");
    try {
      P.cfg.start && P.cfg.start(P);
    } catch {}
    box.classList.add("dgbox");
    !P.cfg.sel.startsWith(".plan.gmday") && box.querySelectorAll(":scope>*").forEach(x => x.matches(P.cfg.sel) && x.classList.add("dgit"));
    for (let e = box; e && e !== root && e.parentElement; e = e.parentElement) e.classList.add("gmkeep");
    h.forEach(x => x.classList.add("gmhide"));
    (P.fan || []).forEach(a => {
      try {
        a.cancel();
      } catch {}
    });
    P.fan = null;
    const sc = FSCR(P.sc);
    sc ? (sc.scrollTop = 0) : scrollTo(0, 0);
    const r = top.getBoundingClientRect(),
      g = (innerHeight - r.height) / 2 - r.top;
    g > 0 && ((top.style.paddingTop = g + "px"), (top.dataset.gmc = 1));
    const er = P.el.getBoundingClientRect();
    (er.bottom > innerHeight - 30 || er.top < 70) && (sc || window).scrollBy(0, er.top + er.height / 2 - innerHeight / 2);
    P.el.style.transform = "";
    P.dy = 0;
    P.y = P.cy + (sc ? sc.scrollTop : scrollY);
    const t1 = top.getBoundingClientRect().top;
    try {
      top.animate([{ transform: "translateY(" + (t0 - t1) + "px) scale(.97)" }, { transform: "none" }], {
        duration: 320,
        easing: "cubic-bezier(.16,.9,.25,1)",
      });
    } catch {}
  }, 250);
}
function UFOC(Q, y0, to) {
  const R = document.documentElement;
  (Q.fan || []).forEach(a => {
    try {
      a.cancel();
    } catch {}
  });
  R.classList.remove("dgfoc", "dgf2");
  document.querySelectorAll(".gmhide,.gmkeep,.dgbox,.dgit").forEach(e => e.classList.remove("gmhide", "gmkeep", "dgbox", "dgit"));
  document.querySelectorAll("[data-gmc]").forEach(e => {
    e.style.paddingTop = "";
    delete e.dataset.gmc;
  });
  const fe = () => {
    let el = Q.el.isConnected ? Q.el : null;
    if (!el) {
      const root = Q.root && Q.root.isConnected ? Q.root : FROOT(document.getElementById("sheetBody") || document.body),
        bx = [...new Set([...root.querySelectorAll(Q.cfg.sel)].map(x => x.parentElement))][Q.bi];
      bx && (el = [...bx.children].filter(x => x.matches(Q.cfg.sel))[to < 0 ? Q.from : to] || null);
    }
    return el;
  };
  y0 = Math.max(70, Math.min(innerHeight * 0.5, y0));
  const fix = () => {
    const el = fe();
    if (!el) return null;
    const sc = FSCR(Q.sc) || el.closest(".panel"),
      d = el.getBoundingClientRect().top - y0;
    Math.abs(d) > 2 && (sc || window).scrollBy(0, d);
    return el;
  };
  const el = fix();
  if (!el) return;
  requestAnimationFrame(fix);
  setTimeout(fix, 160);
  const root = FROOT(el.parentElement),
    { h, n } = FSET(el.parentElement, Q.cfg.sel, root),
    c = el.getBoundingClientRect();
  FLY(FVIS(h.concat(n)), 0, c.top + c.height / 2);
}
function PMv(p, d) {
  if (p && !p.who && (p.sid || p.wsid || p.pgk) && d && p.date !== d) {
    p.mv = Date.now();
    setTimeout(() => {
      try {
        Es(!0);
      } catch {}
    }, 400);
  }
}
function Et() {
  const t = w("#pdate"),
    e = w("#pname");
  if (!o.pe) return;
  (t && t.value && (PMv(o.pe, t.value), o.pe.who && o.pe.date !== t.value && delete o.pe.cmf, (o.pe.date = t.value)),
    e && (o.pe.name = e.value.replace(/\s+/g, " ").trim().slice(0, 60)));
  const n = w("#pwhoname");
  n && (o.pe.who = n.value.replace(/\s+/g, " ").trim().slice(0, 30));
  const s = w("#ppct");
  if (s) {
    const i = parseFloat(String(s.value).replace(",", "."));
    isFinite(i) && (o.pe._pct = Math.min(50, Math.max(0.5, Math.round(i * 10) / 10)));
  }
  (document.querySelectorAll("#sheetBody [data-pc]").forEach(i => {
    const l = o.pe.items[+i.dataset.pi];
    if (l)
      if (i.dataset.pc === "ex") {
        const r = Y(i.value, 300);
        r ? (l.c = r) : delete l.c;
      } else {
        const r = l.s[+i.dataset.pj];
        if (!r) return;
        for (; r.length < 3;) r.push(0);
        r[3] = Y(i.value, 120);
      }
  }),
    document.querySelectorAll("#sheetBody input[data-pf]").forEach(i => {
      const l = o.pe.items[+i.dataset.pi],
        r = l && l.s[+i.dataset.pj];
      if (!r) return;
      const c = parseFloat(String(i.value).replace(",", "."));
      if (i.dataset.pf === "w")
        ((Yt = IuP(l)),
          String(i.value).trim() !== Nr(r[0]) && (r[0] = isFinite(c) && c > 0 ? Math.min(1e3, Math.round(Jn(c) * 1e3) / 1e3) : 0),
          (Yt = null));
      else if (i.dataset.pf === "r2") {
        if (isFinite(c) && c > 0) {
          for (; r.length < 4;) r.push(r.length === 2 ? 0 : "");
          r[4] = Math.round(Math.min(100, Math.max(1, c)));
        }
      } else if (i.dataset.pf === "r") {
        const p = String(i.value).match(/(\d+)\s*[-–—,.\/\s]+\s*(\d+)/);
        if (p) {
          const d = Math.min(100, Math.max(1, +p[1])),
            u = Math.min(100, Math.max(1, +p[2]));
          if (((r[1] = Math.min(d, u)), d !== u)) {
            for (; r.length < 4;) r.push(r.length === 2 ? 0 : "");
            r[4] = Math.max(d, u);
          } else r.length > 4 && (r.length = 4);
        } else isFinite(c) && ((r[1] = Math.round(Math.min(100, Math.max(1, c)))), r.length > 4 && (r.length = 4));
      }
    }),
    PeP());
}
const Re = t =>
  String(t || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();
function kg(t, e) {
  const n = Oe(t),
    s = new Set([...e].map(c => Re(o.ex[c]))),
    i = [],
    l = new Set([Re(t)]),
    r = c => {
      const p = Re(c);
      !c || l.has(p) || s.has(p) || (l.add(p), i.push(c));
    };
  return (
    n &&
      n !== "other" &&
      (o.ex.forEach(c => {
        Oe(c) === n && r(c);
      }),
      Cn[n] && [...Cn[n][1], ...Cn[n][2]].forEach(c => xs[c] && r(il(c)))),
    { g: n, list: i.slice(0, 8) }
  );
}
function Mg(t) {
  const e = o.pe && o.pe._dup;
  if (!e) return "";
  const n = kg(
    e.name,
    t.items.map(s => s.x),
  );
  return (
    '<div class="dupbox"><div class="duph"><b>⚠️ «' +
    y(e.name) +
    "» " +
    a("уже есть в плане") +
    " (" +
    a("упражнение") +
    " " +
    (e.pos + 1) +
    ')</b><button class="sdel" data-a="pdupx" aria-label="' +
    a("Закрыть") +
    '">×</button></div>' +
    (n.list.length
      ? "<p>" +
        (n.g && n.g !== "other"
          ? a("Чтобы не повторяться, замените на похожее упражнение на ту же группу") + " «" + y(ua(n.g)) + "»:"
          : a("Можно заменить на другое упражнение:")) +
        '</p><div class="addpills">' +
        n.list.map(s => '<button data-a="pdupadd" data-x="' + y(s) + '">🔄 ' + y(s) + "</button>").join("") +
        "</div>"
      : "") +
    '<div class="btnrow" style="margin-top:10px"><button class="btn" data-a="pdupforce">➕ ' +
    a("Добавить всё равно") +
    '</button><button class="btn" data-a="pdupshow" data-x="' +
    e.pos +
    '">' +
    a("Показать в плане") +
    ' ↑</button></div><p class="note" style="margin:6px 0 0">' +
    a("Будет отдельным упражнением «") +
    y(Jd(e.name, t)) +
    a("» — со своими подходами и историей.") +
    "</p></div>"
  );
}
function Jd(t, e) {
  const n = l => e.items.some(r => Re(o.ex[r.x]) === Re(l));
  let s = 2,
    i;
  do ((i = t + " (" + s + ")"), s++);
  while (n(i) && s < 20);
  return i.slice(0, 80);
}
const sr = [
  "Беговая дорожка",
  "Ходьба под наклоном",
  "Велотренажёр",
  "Эллипс",
  "Гребной тренажёр",
  "Степпер / лестница",
  "Скакалка",
  "Бег на улице",
  "Быстрая ходьба",
  "Плавание",
  "Интервалы (HIIT)",
];
function Xd(t) {
  t = String(t || "")
    .trim()
    .toLowerCase();
  const e = new Set(((o.pe && o.pe.items) || []).map(l => Re(o.ex[l.x])));
  let n = Vo().filter(l => !e.has(Re(l)) && !ce(l));
  const s = o._prep != null && o.pe && o.pe.items[o._prep] ? Oe(o.ex[o.pe.items[o._prep].x]) : null;
  s && s !== "other" && (n = [...n.filter(l => Oe(l) === s), ...n.filter(l => Oe(l) !== s)]);
  const i = (t ? ExQ(n, t) : n).slice(0, 60);
  return (
    (o._ppl = i),
    i
      .map(
        (l, r) =>
          '<button class="fres" data-a="ppk" data-x="' +
          r +
          '"><span>' +
          y(l) +
          "</span><small>" +
          (Oe(l) && Oe(l) !== "other" ? ua(Oe(l)) : "") +
          "</small></button>",
      )
      .join("") || '<p class="muted" style="margin:4px 2px">' + a("Ничего не найдено — впишите своё упражнение ниже.") + "</p>"
  );
}
function Qd() {
  const t = o._prep != null && o.pe && o.pe.items[o._prep];
  return (
    (t
      ? "<h3>" +
        a("Заменить упражнение") +
        '</h3><p class="muted" style="margin:4px 0 10px;font-size:13.5px">' +
        a("Вместо «") +
        y(o.ex[t.x] || "?") +
        a("». Подходы, веса и комментарии останутся. Сверху — упражнения на ту же группу мышц.") +
        "</p>"
      : "<h3>" + a("Добавить упражнение") + "</h3>") +
    '<input class="field" id="ppq" maxlength="40" autocomplete="off" placeholder="' +
    a("Найти упражнение: присед, жим, тяга…") +
    '"><div class="stack" id="ppl" style="gap:6px;margin-top:10px">' +
    Xd("") +
    '</div><span class="glbl" style="margin-top:14px;display:block">' +
    a("Своё упражнение") +
    '</span><div class="bcm" style="display:grid"><input class="field" id="ppown" maxlength="40" placeholder="' +
    a("Например: Жим в тренажёре Hammer") +
    '"><button class="btn primary" data-a="ppown">' +
    a("Выбрать") +
    '</button></div><button class="btn wide" style="margin-top:12px" data-a="ppback">' +
    a("Назад к плану") +
    "</button>"
  );
}
function or(t) {
  H(Un(), "plan");
  const e = w(".panel");
  e && (e.scrollTop = t ? e.scrollHeight : o._pey || 0);
}
function Zd(t) {
  if (((t = Y(t, 80)), !t || !o.pe)) return;
  const e = o._prep != null && o.pe.items[o._prep] ? o._prep : null;
  if (o.pe.items.some((s, i) => i !== e && Re(o.ex[s.x]) === Re(t))) {
    tt(a("Это упражнение уже есть в плане"));
    return;
  }
  let n = o.ex.findIndex(s => Re(s) === Re(t));
  if ((n < 0 && (o.ex.push(t), (n = o.ex.length - 1), He()), e != null)) {
    const h = Ir(o.pe, n) && tp(o.pe, n);
    ((o.pe.items[e].x = n),
      delete o.pe.items[e].c,
      o.pe.items[e].s.forEach(q => {
        q.length > 3 && (q[3] = "");
      }),
      h && (o.pe.items[e].s = h),
      (o._prep = null),
      k("ok"),
      tt(a("Упражнение заменено")),
      or(!1));
    return;
  }
  (o.pe.items.push({ x: n, s: tp(o.pe, n) }), k("ok"), or(!0));
}
function tp(t, e) {
  const n = Ir(t, e);
  let s = null;
  if (n && n.w) {
    const i = n.w.sets.filter(l => l[0] === e && !l[3]);
    i.length && (s = i.slice(0, 8).map(l => [l[1], l[2]]));
  } else if (n && n.e) {
    const i = (n.e[1] || []).filter(l => l[1] > 0 && !l[2]);
    i.length && (s = i.slice(0, 8).map(l => [+l[0] || 0, +l[1] || 10]));
  }
  if (!s) {
    const HW = t.who != null ? t.who : t._hw,
      i = HW != null ? (HW ? Nn(e, HW) : null) : Nn(e, "");
    s = [0, 1, 2].map(() => [i ? i[1] : 0, i ? i[2] : 10]);
  }
  return s;
}
