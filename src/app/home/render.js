function zd(t) {
  t =
    " " +
    String(t || "")
      .toLowerCase()
      .replace(/ё/g, "е") +
    " ";
  const e = new Set();
  for (const [n, s] of hg) n.test(t) && e.add(s);
  return e;
}
const Ud = new Set(["TBAR", "TOP", "HOR", "BNT", "FLR", "BEN", "INC", "SQ", "LUN", "CUR", "TRI", "SHO", "LEG"]),
  Kd = new Set(["BAR", "DB", "MAC", "BLK"]);
function gg(t, e) {
  const n = zd(o.ex[t]),
    s = (p, d) =>
      [...p]
        .filter(u => d.has(u))
        .sort()
        .join(),
    i = s(n, Ud);
  if (!i) return null;
  const l = p => (p.has("ROW") ? "R" : "") + (p.has("PRS") ? "P" : "");
  let r = null,
    c = 0;
  for (const [p, d] of e) {
    if (p === t) continue;
    const u = zd(o.ex[p]);
    if (s(u, Ud) !== i || l(u) !== l(n)) continue;
    const h = s(n, Kd),
      m = s(u, Kd);
    if (h && m && h !== m) continue;
    let f = 0;
    for (const v of n) u.has(v) && f++;
    const b = f / (n.size + u.size - f);
    b > c && ((c = b), (r = d));
  }
  return r;
}
function Um() {
  let t = 0;
  try {
    t = localStorage.getItem("tb_exu_mig");
  } catch {}
  if (t || !o.plans) return;
  let e = 0;
  for (const n of o.plans)
    if (!n.done)
      for (const s of n.items || []) {
        const i = Kx(s.x);
        i && !s.u && i !== (o.unit || "kg") && ((s.u = i), e++);
      }
  if (o.act && o.act.order) {
    o.act.pu = o.act.pu || {};
    for (const n of o.act.order) {
      const s = Kx(n);
      s && o.act.pu[n] == null && (o.act.pu[n] = s);
    }
  }
  try {
    localStorage.setItem("tb_exu_mig", "1");
  } catch {}
  e && jt();
}
function mg() {
  if (!o.plans || !o.plans.length || !o.hist || !o.hist.length) return;
  const t = q(new Date());
  let e = null,
    n = !1;
  for (const s of o.plans)
    if (!(s.done || s.who != null || s.from || (s.date && s.date < t) || s._aw === o.hist.length)) {
      if (!e) {
        e = new Map();
        for (let i = o.hist.length - 1; i >= 0; i--) for (const l of o.hist[i].sets) !l[3] && l[1] > 0 && e.set(l[0], l);
      }
      for (const i of s.items || []) {
        if (!Array.isArray(i.s) || i.bw || Di(o.ex[i.x]) || ce(o.ex[i.x]) || !i.s.some(r => !r[2] && !(r[0] > 0))) continue;
        const l = e.get(i.x) || gg(i.x, e);
        if (l) for (const r of i.s) !r[2] && !(r[0] > 0) && ((r[0] = l[1]), (n = !0));
      }
      s._aw = o.hist.length;
    }
  if (n)
    try {
      jt();
    } catch (e) {
      ErB(e);
    }
}
function A() {
  if (Id) return;
  try {
    (clearTimeout(TipT), (TipT = setTimeout(TipS, 6e3)), clearTimeout(RemT), (RemT = setTimeout(RemS, 7e3)));
  } catch {}
  Jt === "pview" && G.__pvR && queueMicrotask(G.__pvR);
  Jt === "setg" &&
    queueMicrotask(() => {
      const b = w("#sheetBody");
      Jt === "setg" && b && (b.innerHTML = "<h3>" + a("Настройки") + "</h3>" + kr());
    });
  yg();
  try {
    Um();
  } catch (e) {
    ErB(e);
  }
  try {
    mg();
  } catch (e) {
    ErB(e);
  }
  if (o.act && o.openEx != null && o.tab === "train") {
    const l = $n(o.act, o.openEx);
    l && (o.openEx = l.members[0]);
  }
  let t = null;
  const e = er != null && er !== o.tab,
    n = !e && o.tab === "train" && o.act && tr !== o.openEx;
  if (n) {
    const l = o.openEx != null && document.querySelector('article.ex[data-ex="' + o.openEx + '"]');
    if (l && !yo && !A._glide && !A._after) {
      const c = scrollY + l.getBoundingClientRect().top - Zl();
      if (Math.abs(c - scrollY) > 40 && Math.abs(c - scrollY) < 4e3) {
        ((A._glide = 1),
          $d(c, 0, () => {
            ((A._glide = 0), (A._after = 1));
            try {
              A();
            } finally {
              A._after = 0;
            }
          }));
        return;
      }
    }
    const r = l || document.querySelector('article.ex[data-ex="' + tr + '"]');
    r && (t = { x: r.dataset.ex, top: r.getBoundingClientRect().top });
  } else {
    A._glide && (cancelAnimationFrame(wo), (A._glide = 0));
    /* a set tap (✓, «Записати підхід», round) keeps the open card where it was: the rest timer that appears in the bar must not push it (owner 12.12) */ const l =
      o._keep && Date.now() - o._keep < 300 && o.tab === "train" && o.act && o.openEx != null && document.querySelector("article.ex.open");
    l && (t = { x: l.dataset.ex, top: l.getBoundingClientRect().top });
  }
  o._keep = 0;
  LK() && !Rs() && (o.tab === "prog" || (o.tab === "hist" && !HCo() && !HSh())) && (o.tab = "train");
  const s =
    (o.tab === "train" && !o.act ? NtB() : "") +
    (o.tab === "train" && o.home !== "coach" && !o.act ? CwB() + Z0() + ig() + dg() : "") +
    (o.tab === "train" || o.tab === "hist" ? ug() : "") +
    { train: kp, hist: _p, food: Au, prog: Lp, lab: LbV }[o.tab]();
  {
    const l = w("#rest");
    l && l.parentNode !== document.body && document.body.insertBefore(l, document.querySelector("nav.tabbar"));
  }
  w("#view").innerHTML =
    (o.tab === "food" && o.fsec === "menu" && o.msel === "me"
      ? '<button class="hqbk" data-a="fsec" data-x="" aria-label="' + a("Вернуться в предыдущее меню") + '">‹</button>'
      : "") +
    (o.tab === "train" && !o.act ? HHd() + xr() : FNW() ? "" : FHQ()) +
    s +
    APF();
  document.body.classList.toggle("hnew", o.tab === "train" && !o.act);
  document.body.classList.toggle("fnew", FNW());
  {
    const l = document.querySelector("#sheetBody #clcardmark");
    if (l) {
      const r = w("#sheetBody");
      r.innerHTML =
        l.dataset.list === "hi"
          ? Al(l.dataset.n)
          : l.dataset.list === "pl"
            ? Gi(l.dataset.n)
            : l.dataset.list
              ? qr(l.dataset.n)
              : sn(l.dataset.n);
    }
  }
  document.querySelectorAll(".tab").forEach(l => l.toggleAttribute("aria-current", !1));
  const i = document.querySelector('.tab[data-x="' + o.tab + '"]');
  i && i.setAttribute("aria-current", "page");
  {
    const l = w("#restSlot"),
      r = w("#rest");
    l && r && l.appendChild(r);
  }
  if ((document.body.classList.toggle("inwk", !!o.act && o.tab === "train"), Xa(!!o.act), ts(), nr(), e && !yo)) {
    const l = w("#view");
    (l.classList.remove("vin"), l.offsetWidth, l.classList.add("vin"));
  }
  /* hints right away, not 60 ms later: the screen was drawn once without them and jumped when they came (bug 12.12) */ try {
    (Hd(w("#view")), _d());
  } catch {}
  if (t) {
    const l = document.querySelector('article.ex[data-ex="' + t.x + '"]');
    l && (cancelAnimationFrame(wo), scrollTo(0, scrollY + l.getBoundingClientRect().top - t.top));
  }
  if (n && o.openEx != null) {
    const l = document.querySelector("article.ex.open");
    if (l) {
      yo || l.classList.add("exin");
      const r = l.getBoundingClientRect(),
        c = Zl();
      (r.top < c || r.top > innerHeight * 0.45) && Ja(l);
    }
  }
  if (o._newSet != null) {
    const l = document.querySelector('.chip[data-x="' + o._newSet + '"]');
    (l && !yo && l.classList.add("cnew"), (o._newSet = null));
  }
  (o.act && o.openEx != null && o.act.cx !== o.openEx && ((o.act.cx = o.openEx), It()), (tr = o.openEx), (er = o.tab), Pd());
  try {
    HnG();
  } catch {}
}
function nr() {
  if (B)
    try {
      o.act || Y0.includes(Jt) ? B.enableClosingConfirmation() : B.disableClosingConfirmation();
    } catch {}
}
