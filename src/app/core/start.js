Object.assign(G, ZapG);
(document.addEventListener("click", t => {
  (Wd(), o.act && Yd());
  const e = t.target.closest("[data-a]");
  if (!e) return;
  if (window.__DZ && window.__DZ(e, t)) return;
  if (LkB(e.dataset.a, e.dataset.x)) return;
  const n = G[e.dataset.a];
  if (!n) return;
  FeC++;
  const hx = HxS(e);
  (n(e.dataset.x, e), hx && HxR(hx));
}),
  document.addEventListener("change", t => {
    if (
      t.target.id === "w" ||
      t.target.id === "r" ||
      (t.target.classList && (t.target.classList.contains("win") || t.target.classList.contains("rin")))
    ) {
      const e = +t.target.dataset.x;
      (Pn(e), A());
    }
    if (t.target.dataset && t.target.dataset.mn != null) {
      const e = Vt(),
        n = e && e.d[o.mday][+t.target.dataset.mn];
      n && No(e) && ((n.n = Y(t.target.value, 30) || n.n), Tn(e, o.mday));
    }
    (t.target.id === "sc" && o.act && (pn(+t.target.dataset.x).c = Y(t.target.value, 120)),
      t.target.id === "exn" &&
        o.act &&
        ((o.act.notes = o.act.notes || {}), (o.act.notes[+t.target.dataset.x] = Y(t.target.value, 300)), It()));
  }),
  document.addEventListener("input", t => {
    if (/^cdf[cga]$/.test(t.target.id)) {
      o.cd[t.target.id.slice(2)] = t.target.value;
      const i = w("#cdlist");
      i && (i.innerHTML = bd());
      return;
    }
    if (t.target.id === "fn") {
      (hc(t.target.value), fn());
      return;
    }
    if (t.target.id === "asq") {
      const i = w("#asl");
      i && (i.innerHTML = Ic(t.target.value));
      const l = w("#aslbl");
      l && (l.textContent = t.target.value.trim() ? a("Результаты поиска") : a("Подходящие замены"));
      return;
    }
    if (t.target.id === "ppq") {
      const i = w("#ppl");
      i && (i.innerHTML = Xd(t.target.value));
      return;
    }
    if (t.target.id === "gmq") {
      const i = w("#gml");
      i && (i.innerHTML = Dc(t.target.value));
      return;
    }
    if (t.target.id === "gsq") {
      const i = w("#gsl");
      i && (i.innerHTML = Oc(t.target.value));
      const l = w("#gslbl");
      l && (l.textContent = t.target.value.trim() ? a("Результаты поиска") : a("Подходящие замены"));
      return;
    }
    if (t.target.id === "myq") {
      const i = w("#myres");
      i && (i.innerHTML = n0(t.target.value));
      return;
    }
    if (["fk", "fp", "ff", "fc"].includes(t.target.id)) {
      ((o._fauto = !1), (o._fsrc = null), fn());
      return;
    }
    if (t.target.id === "fg" || t.target.id === "fw") {
      fn();
      return;
    }
    const e = t.target.id;
    if (e !== "ckg" && e !== "clb") return;
    const n = parseFloat(String(t.target.value).replace(",", ".")),
      s = w(e === "ckg" ? "#clb" : "#ckg");
    s && (s.value = isFinite(n) ? Fn(e === "ckg" ? n * Gt : n / Gt) : "");
  }),
  document.addEventListener("keydown", t => {
    if ((t.key === "Enter" && t.target.id === "newex" && (t.preventDefault(), G.newex()), t.key === "Enter" && t.target.id === "rnm")) {
      t.preventDefault();
      const e = document.querySelector('[data-a="rnsave"]');
      e && G.rnsave(e.dataset.x);
    }
    t.key === "Escape" && !w("#sheet").hidden && W();
  }));
function fi(t) {
  if (((t = t || document.querySelector("#bioov iframe")), !!t))
    try {
      const e = document.documentElement.getAttribute("data-brand") !== "orange",
        n = t.contentDocument.documentElement.style,
        s = getComputedStyle(document.documentElement);
      t.contentDocument.documentElement.setAttribute("data-theme", document.documentElement.getAttribute("data-theme") || "dark");
      e
        ? ["--accent", "--accent-b", "--bg", "--card", "--line"].forEach(i => n.setProperty(i, s.getPropertyValue(i).trim()))
        : ["--accent", "--bg", "--card", "--line"].forEach(i => n.removeProperty(i));
    } catch {}
}
const ip = () => (ht && B.isVersionAtLeast && B.isVersionAtLeast("6.9") ? B.CloudStorage : null);
function _g() {
  try {
    document.documentElement.getAttribute("data-brand") === "matrix" && !K.owner && (window.__setBrand("gold"), fi(), vo(), A());
  } catch {}
}
function vo() {
  if ((window.__applyTheme(), ht)) {
    try {
      const t = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#0A0A0A";
      (B.setHeaderColor(t), B.setBackgroundColor(t), B.setBottomBarColor && B.setBottomBarColor(t));
    } catch {}
  }
}
try {
  const t = ip();
  t &&
    t.getItem("tb_brand", (e, n) => {
      if (
        !e &&
        n &&
        window.__brands.indexOf(n) >= 0 &&
        n !== document.documentElement.getAttribute("data-brand") &&
        (n !== "matrix" || K.owner)
      ) {
        window.__setBrand(n);
        try {
          (fi(), vo(), A());
        } catch {}
      }
    });
} catch {}
(ht && (B.ready(), B.expand(), vo(), B.onEvent("themeChanged", vo), B.BackButton && B.BackButton.onClick(bg)),
  document.querySelectorAll("[data-i18n]").forEach(t => (t.textContent = a(t.dataset.i18n))),
  document.querySelector(".sx").setAttribute("aria-label", a("Закрыть")),
  document.querySelectorAll("[data-i18n-aria]").forEach(t => t.setAttribute("aria-label", a(t.dataset.i18nAria))),
  (document.title = "Million " + a("Трекер")),
  Promise.all([
    mp().then(async () => {
      (await Mu(),
        setTimeout(async () => {
          /* no answer about the lost plans: the cleanup would remove what the next start still has to read */
          if (!(await PrR())) return;
          let G1 = 0;
          try {
            localStorage.getItem("tb_gc3") || (localStorage.setItem("tb_gc3", "1"), (G1 = 2));
          } catch {}
          os(G1);
        }, 3e3),
        !ht &&
          o.demo &&
          !o.mp.me &&
          (qu(),
          (() => {
            try {
              const m = o.mp.me;
              m && MSc(m, 0.15) && mn(m);
            } catch {}
          })(),
          o.tab === "food" && A()));
    }),
    Zs(),
  ])
    .then(() => {
      (ht &&
        Ot &&
        o.plans.some(t => t.from && !t.who && t.rcv && t.rcv > Date.now() - 14 * 864e5) &&
        _t("/api/status", { cl: 1 }).catch(() => {}),
        o.act &&
          o.act.order.length &&
          (o.openEx = (() => {
            const q = o.act,
              z = Qn(q.sets);
            if (q.cx != null && q.order.includes(q.cx)) return q.cx;
            const f = q.order.find(x => {
              const p = q.plan && q.plan.find(b => b.x === x);
              return p ? (z.get(x) || []).length < p.s.length : !(z.get(x) || []).length;
            });
            return f != null ? f : q.order[q.order.length - 1];
          })()),
        A(),
        setInterval(vg, 1e3),
        setTimeout(FnS, 5e3),
        setInterval(FnS, 6e4),
        j0(() => {
          (fu(), ZapGo(), setTimeout(Dd, 1200));
        }),
        setTimeout(yu, 4e3),
        setTimeout(() => Es(!1), 6e3),
        setTimeout(Mh, 8e3),
        setTimeout(() => {
          try {
            gp();
          } catch {}
        }, 2e3),
        setTimeout(Vc, 2500),
        setTimeout(() => {
          nc(!0).catch(ErB);
        }, 3500),
        setTimeout(() => {
          (IbG().catch(ErB), PGt().catch(ErB), ChgR().catch(ErB), JPr());
        }, 3e3),
        /* the biomechanics page comes after the start, so it opens at once and also without a network later */ setTimeout(() => {
          BioLd().catch(() => {});
        }, 4e3),
        setTimeout(() => {
          SrvC().catch(ErB);
        }, 5e3),
        setInterval(() => {
          document.hidden || (IbG().catch(ErB), PGt().catch(ErB), ChgR().catch(ErB), JPr());
        }, 12e4),
        setTimeout(() => {
          LkM().catch(ErB);
        }, 9e3),
        document.addEventListener("visibilitychange", () => {
          document.hidden ||
            (CqL(), CwRd().catch(ErB), (ChgR._n = {}), nc(!0).catch(ErB), IbG().catch(ErB), PGt().catch(ErB), ChgR().catch(ErB), JPr(1));
        }),
        addEventListener("online", () => {
          (CqL(1),
            setTimeout(() => CqL(1), 15e3) /* a write whose last try failed just before the network came back */,
            (ChgR._n = {}),
            ChgR().catch(ErB),
            BioLd().catch(() => {}),
            JPr(1));
        }),
        setInterval(() => {
          document.hidden || (CqL(), CwRd().catch(ErB), nc().catch(ErB));
        }, 6e4));
      try {
        B &&
          B.onEvent &&
          B.onEvent("activated", () => {
            nc(!0).catch(ErB);
          });
      } catch {}
    })
    .catch(t => {
      try {
        (console.error(t), ErR("boot: " + ((t && t.message) || t), t && t.stack));
      } catch {}
      const e = document.getElementById("view");
      if (!e) return;
      try {
        const s = document.getElementById("splash");
        s && s.remove();
      } catch {}
      Id = !0;
      try {
        const s = document.querySelector("nav.tabbar");
        (s && (s.style.display = "none"), W());
      } catch {}
      e.innerHTML =
        '<div style="padding:72px 24px;text-align:center"><h2 style="margin:0 0 10px">' +
        a("Не удалось загрузить данные") +
        '</h2><p class="muted" style="margin:0 0 22px">' +
        a("Проверьте подключение к интернету и попробуйте ещё раз. Ваши данные в сохранности.") +
        '</p><button class="btn primary wide" id="bootRetry">' +
        a("Повторить") +
        "</button></div>";
      const n = document.getElementById("bootRetry");
      n && (n.onclick = () => location.reload());
    }),
  window.addEventListener("unhandledrejection", t => {
    if (t && t.reason && t.reason.message === "cloud-read")
      try {
        (t.preventDefault(), tt(a("Нет связи с Telegram. Проверьте интернет и повторите.")));
      } catch {}
  }),
  (() => {
    let t = null;
    (document.addEventListener(
      "touchstart",
      e => {
        const n = e.target.closest && e.target.closest("[data-sw]");
        if (!n || e.target.closest("input")) {
          t = null;
          return;
        }
        const s = e.touches[0];
        t = { r: n, x: s.clientX, y: s.clientY, dx: 0, h: null };
      },
      { passive: !0 },
    ),
      document.addEventListener(
        "touchmove",
        e => {
          if (!t) return;
          const n = e.touches[0],
            s = n.clientX - t.x,
            i = n.clientY - t.y;
          if (t.h === null) {
            if (Math.abs(s) < 8 && Math.abs(i) < 8) return;
            t.h = Math.abs(s) > Math.abs(i) * 1.3;
          }
          if (!t.h) {
            t = null;
            return;
          }
          ((t.dx = t.r.dataset.swr ? Math.max(-160, Math.min(130, s)) : Math.min(0, s)),
            (t.r.style.transform = "translateX(" + t.dx + "px)"),
            t.r.classList.toggle("wsdrag", t.dx < -90),
            t.r.classList.toggle("wsdup", t.dx > 80),
            e.cancelable && e.preventDefault());
        },
        { passive: !1 },
      ),
      document.addEventListener("touchcancel", () => {
        /* iOS / Telegram took the gesture: put the row back, no action (15.12) */ if (!t) return;
        const e = t;
        t = null;
        e.h &&
          ((e.r.style.transition = "transform .18s"),
          (e.r.style.transform = ""),
          e.r.classList.remove("wsdrag", "wsdup"),
          setTimeout(() => {
            e.r.style.transition = "";
          }, 200));
      }),
      document.addEventListener("touchend", () => {
        if (!t) return;
        const e = t;
        if (((t = null), e.dx > 80 && e.r.dataset.swr)) {
          const n = e.r,
            sw = n.dataset.sw,
            fn = n.dataset.swr;
          ((n.style.transition = "transform .18s"), (n.style.transform = ""), n.classList.remove("wsdup"), G[fn] && G[fn](sw));
          const x = c => {
            (c.stopPropagation(), c.preventDefault());
          };
          (document.addEventListener("click", x, { capture: !0, once: !0 }),
            setTimeout(() => document.removeEventListener("click", x, { capture: !0 }), 300));
          return;
        }
        if (e.dx < -90)
          ((e.r.style.transition = "transform .18s"),
            (e.r.style.transform = "translateX(-110%)"),
            setTimeout(() => {
              const n = e.r;
              (G[n.dataset.swa || "sdel"](n.dataset.sw),
                n.isConnected && ((n.style.transition = "transform .18s"), (n.style.transform = ""), n.classList.remove("wsdrag")));
            }, 170));
        else if (e.h) {
          ((e.r.style.transition = "transform .18s"),
            (e.r.style.transform = ""),
            e.r.classList.remove("wsdrag"),
            setTimeout(() => {
              e.r.style.transition = "";
            }, 200));
          const n = s => {
            (s.stopPropagation(), s.preventDefault());
          };
          (document.addEventListener("click", n, { capture: !0, once: !0 }),
            setTimeout(() => document.removeEventListener("click", n, { capture: !0 }), 300));
        }
      }));
  })());
