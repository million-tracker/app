(() => {
  const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    TG = "[data-a],button,a[href],input,textarea,select,label,[role=button],summary";
  /* tap mark (owner 03.12): ring shrinks into a glowing accent dot under the finger, on release it opens up and fades */
  let T = null;
  const off = (q, now) => {
    if (!q) return;
    const go = () => {
      q.classList.remove("dn");
      q.classList.add("up");
      setTimeout(() => q.remove(), 480);
    };
    T === q && (T = null);
    const w = Math.max(0, 130 - (performance.now() - q._t));
    now || !w ? go() : setTimeout(go, w);
  };
  document.addEventListener(
    "pointerdown",
    e => {
      if (RM() || e.button > 0 || !e.isPrimary) return;
      const t = e.target && e.target.closest && e.target.closest(TG);
      if (!t || t.closest("#mkp,#splash") || t.disabled) return;
      off(T, 1);
      const q = document.createElement("i");
      q.className = "tpx";
      q.setAttribute("aria-hidden", "true");
      q.style.left = e.clientX + "px";
      q.style.top = e.clientY + "px";
      q._t = performance.now();
      q._x = e.clientX;
      q._y = e.clientY;
      document.body.appendChild(q);
      T = q;
      q.offsetWidth;
      q.classList.add("dn");
    },
    { capture: !0, passive: !0 },
  );
  document.addEventListener(
    "pointermove",
    e => {
      T && e.isPrimary && Math.hypot(e.clientX - T._x, e.clientY - T._y) > 10 && off(T, 1);
    },
    { capture: !0, passive: !0 },
  );
  ["pointerup", "pointercancel"].forEach(k =>
    document.addEventListener(
      k,
      e => {
        e.isPrimary && off(T, k === "pointercancel");
      },
      { capture: !0, passive: !0 },
    ),
  );
  /* typed character rises and lights up in the accent colour, then settles (inputs only; a mirror over the field for .3 s) */
  let M = null,
    MP = null,
    MT = 0;
  const cx = document.createElement("canvas").getContext("2d");
  const clr = () => {
    clearTimeout(MT);
    MP && MP.classList.remove("mktf");
    M && M.remove();
    M = MP = null;
  };
  window.TypFx = (P, c) => {
    try {
      if (
        RM() ||
        !P ||
        !P.isConnected ||
        (P.tagName !== "INPUT" && !P.classList.contains("nmf")) ||
        P.type === "password" ||
        !c ||
        c.length > 2 ||
        !c.trim()
      )
        return;
      clr();
      const cs = getComputedStyle(P),
        v = P.value || "",
        e = P.selectionEnd == null ? v.length : P.selectionEnd,
        s = e - c.length;
      if (s < 0 || v.slice(s, e) !== c) return;
      const f = k => parseFloat(cs[k]) || 0;
      cx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      const ls = f("letterSpacing"),
        W = t => cx.measureText(t).width + ls * t.length,
        pl = f("paddingLeft"),
        pt = f("paddingTop"),
        cw = P.clientWidth - pl - f("paddingRight"),
        ch = P.clientHeight - pt - f("paddingBottom"),
        fw = W(v);
      if (fw > cw - 2 || P.scrollLeft > 0 || ch < 6) return;
      let o = 0;
      /center|right|end/.test(cs.textAlign) && (o = cs.textAlign === "center" ? (cw - fw) / 2 : cw - fw);
      const r = P.getBoundingClientRect(),
        b = document.createElement("div");
      b.id = "mktyp";
      b.setAttribute("aria-hidden", "true");
      Object.assign(b.style, {
        left: r.left + f("borderLeftWidth") + pl + "px",
        top: r.top + f("borderTopWidth") + pt + "px",
        width: cw + "px",
        height: ch + "px",
      });
      const d = document.createElement("div");
      [
        "fontFamily",
        "fontSize",
        "fontWeight",
        "fontStyle",
        "letterSpacing",
        "fontVariantNumeric",
        "fontFeatureSettings",
        "fontKerning",
        "textTransform",
        "color",
      ].forEach(k => (d.style[k] = cs[k]));
      Object.assign(d.style, { left: o + "px", top: 0, height: ch + "px", lineHeight: ch + "px" });
      const n = document.createElement("i");
      n.textContent = c;
      d.append(v.slice(0, s), n, v.slice(e));
      b.appendChild(d);
      document.body.appendChild(b);
      P.classList.add("mktf");
      M = b;
      MP = P;
      MT = setTimeout(clr, 320);
    } catch {
      clr();
    }
  };
  document.addEventListener("keydown", e => {
    const t = e.target;
    e.key === "Enter" && e.isTrusted && t && t.classList && t.classList.contains("nmf") && e.preventDefault();
  });
  document.addEventListener(
    "input",
    e => {
      const t = e.target;
      e.inputType === "insertText" && e.data && TypFx(t, e.data);
    },
    !0,
  );
  addEventListener("scroll", () => M && clr(), { capture: !0, passive: !0 });
  document.addEventListener("focusout", () => M && clr(), !0);
})();
