const Sg = {
  ppick() {
    (Et(), (o._prep = null));
    const t = w(".panel");
    ((o._pey = t ? t.scrollTop : 0), H(Qd(), "ppick"));
  },
  prep(t) {
    (Et(), (o._prep = +t));
    const e = w(".panel");
    ((o._pey = e ? e.scrollTop : 0), H(Qd(), "ppick"));
  },
  ppk(t) {
    const e = (o._ppl || [])[+t];
    e && Zd(e);
  },
  ppown() {
    const t = Y((w("#ppown") || {}).value, 40);
    if (!t) {
      const e = w("#ppown");
      e && e.focus();
      return;
    }
    Pa(t, "#ppown", "ppown") && Zd(t);
  },
  exsug(t) {
    let e = null;
    try {
      e = JSON.parse(t);
    } catch {
      return;
    }
    const n = w(e.s);
    (n && ((n.value = e.v), (n.style.borderColor = "")),
      document.querySelectorAll(".exsug").forEach(s => s.remove()),
      k("ok"),
      e.a && G[e.a] && G[e.a](e.g));
  },
  ppback() {
    ((o._prep = null), or(!1));
  },
};
/* plan editor: own and client plans are separate (no «Для кого» switch); when the client changes, every weight is taken from the new client (none = 0) */ const PeK =
  t => (t.who == null ? "@" : "c:" + String(t.who).trim().toLowerCase());
function PeT(t) {
  (t._pk == null && (t._pk = PeK(t)), t.items.forEach(i => i._af == null && (i._af = JSON.stringify(i.s))));
}
function PeP() {
  const p = o.pe;
  if (!p || p._tpl != null || p._pk == null) return;
  const k = PeK(p);
  if (p._pk === k) return;
  const k0 = p._pk;
  p._pk = k;
  if (k0 === "c:") {
    const T = { items: p.items.map(i => ({ x: i.x, s: (i.s || []).map(z => z.slice()) })) };
    (PCw(T, p.who),
      p.items.forEach((i, n) =>
        (i.s || []).forEach((z, j) => {
          +z[0] > 0 || (z[0] = T.items[n].s[j][0]);
        }),
      ));
  } else PCw(p, p.who);
  p.items.forEach(i => (i._af = JSON.stringify(i.s)));
}
function PCw(c, to) {
  for (const i of c.items || []) {
    if (!Array.isArray(i.s) || ce(o.ex[i.x])) continue;
    const r = tp({ who: to }, i.x),
      h = r.some(z => +z[0] > 0);
    i.s.forEach((z, j) => {
      Array.isArray(z) && (z[0] = h ? (r[j] || r[r.length - 1])[0] : 0);
    });
  }
}
function PeS(t) {
  (delete t._pk, (t.items || []).forEach(i => delete i._af));
}
function Dt() {
  const t = w(".panel").scrollTop;
  ((w("#sheetBody").innerHTML = Un()), (w(".panel").scrollTop = t));
}
function ep(t) {
  o.act && (o.act.order.includes(t) || o.act.order.push(t), (o.openEx = t), It(), W(), A());
}
