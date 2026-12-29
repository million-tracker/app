const Sr = 4,
  SsN = n => a(n >= 4 ? "Квадросет" : n === 3 ? "Трисет" : "Суперсет");
/* replaced mid-group (owner 08.12): rj = {new: old}; the new exercise continues the old one's slot, so a group keeps its size and rounds stay in line */ function SsJ(
  t,
  e,
) {
  const n = e || {},
    s = [];
  for (const i of t) {
    const l = n[i],
      r = l != null ? s.find(c => c[c.length - 1] === l) : null;
    r ? r.push(i) : s.push([i]);
  }
  return s;
}
function Mp(t, e, n, s) {
  const i = e.members,
    l = i[0],
    r = i.includes(o.openEx),
    c = D => (n.get(D) || []).length,
    p = D => (t.plan ? t.plan.find(S => S.x === D) : null),
    SL = SsJ(i, t.rj),
    CL = D => D.flatMap(S => n.get(S) || []),
    PL = D => D.reduce((S, L) => S + (p(L) ? p(L).s.length : 0), 0),
    d = Math.max(...SL.map(D => CL(D).length)),
    u = i.every(p) ? Math.max(...SL.map(PL)) : 0,
    h = u && SL.every(D => CL(D).length >= PL(D)),
    m = u ? d + a(" из ") + u + " " + a("кругов") + (h ? " ✓" : "") : d ? d + " " + a("кругов") : a("нет подходов"),
    f = D => {
      const S = t.sets.indexOf(D);
      return (
        '<button class="chip' +
        (D[3] === 2 ? " lu" : D[3] ? " wu" : "") +
        (D[5] ? " hasc" : "") +
        '" data-a="setc" data-x="' +
        S +
        '" data-sw="' +
        D[0] +
        ":" +
        t.sets.filter(L => L[0] === D[0]).indexOf(D) +
        '" data-swa="sdel">' +
        (D[3] ? "<i>" + (D[3] === 2 ? a("П") : a("Р")) + "</i>" : "") +
        CwL(D[1]) +
        "<b>×</b>" +
        D[2] +
        "</button>"
      );
    };
  let b = "",
    v = 0;
  for (let D = 0; D < d; D++) {
    const S = SL.map($ => CL($)[D]),
      L = S.every($ => !$ || $[3]),
      J = S[0] && s ? s.get(S[0]) : null;
    b +=
      '<div class="ssround"><span class="ssn">' +
      (L ? "·" : ++v) +
      '</span><div class="ssrc">' +
      S.map($ => ($ ? f($) : '<span class="ssgap">—</span>')).join('<b class="ssplus">+</b>') +
      "</div>" +
      (J != null ? "<s>" + St(J) + "</s>" : "") +
      "</div>";
  }
  let x =
    '<article class="ex ss sscard' +
    (r ? " open" : "") +
    '" data-ex="' +
    l +
    '"><header data-a="open" data-x="' +
    l +
    '" aria-expanded="' +
    r +
    '"><h3><span class="sst"><i class="chn">⛓</i> ' +
    SsN(SL.length) +
    " " +
    e.letter +
    "</span><br>" +
    SL.map(D => D.map(S => y(o.ex[S] || "?")).join(" → ")).join(' <span class="ssplus">+</span> ') +
    '</h3><span class="meta' +
    (h ? " done" : "") +
    '">' +
    m +
    "</span></header>";
  const M = d
    ? '<div style="padding:0 16px 14px">' +
      ge(
        i.map(D => n.get(D) || []),
        s,
        t.bw,
      ) +
      "</div>"
    : "";
  if (!r) return x + (b ? '<div class="ssrows">' + b + "</div>" : "") + M + "</article>";
  const _ = t.order,
    j = _.indexOf(l),
    N = _.indexOf(i[i.length - 1]);
  ((x +=
    '<div class="body"><div class="mvrow dgtip">' +
    '<span class="dgh" aria-hidden="true">' +
    DGI +
    "</span>" +
    "<span>" +
    a("Зажмите и перетащите, чтобы поменять порядок") +
    "</span></div>" +
    (b
      ? '<div class="sethint">' +
        a("Нажмите на подход, чтобы изменить его или добавить комментарий") +
        ' ↑</div><div class="ssrows">' +
        b +
        "</div>"
      : "")),
    i.forEach((D, S) => {
      ce(o.ex[D]) || SoR(t, D);
      Yt = Xt(D);
      const L = pn(D),
        J = p(D),
        $ = c(D);
      ((x +=
        '<div class="ssm"><div class="ssmh"><b><i>' +
        e.letter +
        (S + 1) +
        "</i>" +
        y(o.ex[D] || "?") +
        '</b><span><button data-a="aswap" data-x="' +
        D +
        '" aria-label="' +
        a("Заменить упражнение") +
        '">🔄</button><button data-a="ren" data-x="ex:' +
        D +
        '" aria-label="' +
        a("Переименовать упражнение") +
        '">' +
        Fa +
        "</button></span></div>" +
        zn(t.pc && t.pc[D], "coach") +
        (J ? Vs(J.s, $, o.ex[D], D, Xt(D) || o.unit || "kg") : DbL(o.ex[D])) +
        (() => {
          const it = qt() ? String(Math.round(bt(L.w) * 2) / 2) : String(Fn(bt(L.w))),
            vt = L.wu === 2 ? 2 : L.wu ? 1 : 0,
            Ht = (n.get(D) || []).filter(P => !P[3]).length + 1;
          return (
            '<div class="wrow ssw t' +
            vt +
            '"><span class="wsn">' +
            (vt === 2 ? a("П") : vt === 1 ? a("Р") : Ht) +
            '</span><div class="wst"><button data-a="w-" data-x="' +
            D +
            '" aria-label="' +
            a("Меньше вес") +
            '">−</button><label class="wl"><input class="win" data-x="' +
            D +
            '" inputmode="decimal" value="' +
            it +
            '" style="width:' +
            (it.length + 0.9) +
            'ch" aria-label="' +
            a("Вес") +
            ", " +
            Z() +
            '"><small>' +
            Z() +
            '</small><i class="wlb" aria-hidden="true">' +
            WLb(it) +
            '</i></label><button data-a="w+" data-x="' +
            D +
            '" aria-label="' +
            a("Больше вес") +
            '">+</button></div><div class="wst"><button data-a="r-" data-x="' +
            D +
            '" aria-label="' +
            a("Минус повтор") +
            '">−</button><label><input class="rin" data-x="' +
            D +
            '" inputmode="numeric" value="' +
            L.r +
            '" style="width:' +
            (String(L.r).length + 0.9) +
            'ch" aria-label="' +
            a("Повторы") +
            '"><small>' +
            a("повт.") +
            '</small></label><button data-a="r+" data-x="' +
            D +
            '" aria-label="' +
            a("Плюс повтор") +
            '">+</button></div></div>'
          );
        })() +
        "</div>"),
        (Yt = null));
    }));
  const U = h ? ls(t, i[i.length - 1]) : null;
  return (
    (x +=
      (h
        ? '<div class="goaldone">✓ ' +
          a("Цель по плану выполнена") +
          '</div><div class="actions" style="display:block"><button class="btn primary wide" style="width:100%" data-a="exdone" data-x="' +
          i[i.length - 1] +
          '">' +
          (U != null ? a("Завершить упражнение") + " → " + y(o.ex[U]) : a("Все упражнения выполнены — завершить тренировку")) +
          '</button><button class="link" style="display:block;margin:10px auto 0" data-a="sround" data-x="' +
          l +
          '">+ ' +
          a("Записать ещё подход") +
          "</button></div>"
        : '<div class="logrow"><button class="btn primary" data-a="sround" data-x="' +
          l +
          '"><i class="chn">⛓</i> ' +
          a("Записать подход суперсета") +
          '</button><button class="btn" data-a="exdone" data-x="' +
          i[i.length - 1] +
          '">' +
          a("Завершить упражнение") +
          "</button></div>") +
      '<button class="ssun" data-a="ssun" data-x="' +
      l +
      '">' +
      a("Разъединить суперсет") +
      "</button></div></article>"),
    x
  );
}
function Sp(t, e) {
  const n = t.order,
    s = n.indexOf(e);
  return n.length < 2 ? "" : '<span class="dgh mvi" style="margin-left:auto" aria-hidden="true">' + DGI + "</span>";
}
function Lg(t, e) {
  const n = t.order,
    s = n.indexOf(e);
  return n.length < 2
    ? ""
    : '<div class="mvrow dgtip">' +
        '<span class="dgh" aria-hidden="true">' +
        DGI +
        "</span>" +
        "<span>" +
        a("Зажмите и перетащите, чтобы поменять порядок") +
        "</span></div>";
}
function pa(t, e) {
  t.rd = t.rd || {};
  const n = t.plan && t.plan.find(c => c.x === e),
    s = t.sets.filter(c => c[0] === e),
    i = s.length,
    l = () => {
      const c = s[s.length - 1] || (t.from ? null : Nn(e));
      return c ? c[1] : t.from ? 0 : +pn(e).w || 0;
    };
  let r = t.rd[e];
  if (n) {
    const c = Math.max(0, n.s.length - i);
    (!Array.isArray(r) || r.length !== c) &&
      ((r = n.s.slice(i).map(p => ({ w: p[0] > 0 ? p[0] : l(), r: p[1] || 10, t: p[2] || 0 }))), (t.rd[e] = r));
  } else if (!Array.isArray(r)) {
    const c = pn(e),
      p = s[s.length - 1];
    ((r = [{ w: p ? p[1] : +c.w || 0, r: p ? p[2] : +c.r || 10, t: 0 }]), (t.rd[e] = r));
  }
  return r;
}
function CwL(v) {
  const l = WLb(WR(v));
  return l ? '<span class="cwl">' + Nt(v) + "<u>" + l + "</u></span>" : Nt(v);
}
function WLb(v) {
  const k = +String(v).replace(",", ".") || 0;
  return k > 0 ? "≈ " + at(Math.round(k * 2.20462 * 10) / 10) + " lb" : "";
}
document.addEventListener("input", e => {
  const t = e.target;
  if (!t || !t.classList || !((t.classList.contains("wsv") && /:w$/.test(t.dataset.sv || "")) || t.classList.contains("win"))) return;
  const b = t.parentNode && t.parentNode.querySelector(".wlb");
  b && (b.textContent = WLb(t.value));
});
/* set rows keep their place on the screen (bug 14.12: ✓ on the 3rd row moved it to the top): t.so[x] = screen rows of the done sets in logged order, pending rows fill the free rows in order. Only screen order: logged sets, plan slots and indexes (data-x) stay as they were */ function SoL(
  t,
  x,
  nd,
  np,
) {
  (nd == null && (nd = t.sets.filter(s => s[0] === x).length), np == null && (np = pa(t, x).length));
  const N = nd + np,
    u = [];
  t.so = t.so || {};
  for (const v of t.so[x] || []) u.length < nd && Number.isInteger(v) && v >= 0 && v < N && !u.includes(v) && u.push(v);
  for (let v = 0; u.length < nd && v < N; v++) u.includes(v) || u.push(v);
  t.so[x] = u;
  const L = [];
  let k = nd;
  for (let v = 0; v < N; v++) {
    const j = u.indexOf(v);
    L.push(j >= 0 ? j : k++);
  }
  return L;
}
function SoF(t, x, P) {
  const u = t.so[x];
  let q = 0;
  for (let v = 0; v < P; v++) u.includes(v) || q++;
  return q;
}
function SoS(t, x, P, d) {
  t.so[x] = t.so[x].map(v => (v > P ? v + d : v));
}
/* order of sets by type (owner 29.12: «Сверху идут рабочие подходы, внизу идут разминочные, подводящие»): warm-up → ramp-up → working, the order inside a type stays. The same array when nothing moves */ function SoT(
  s,
  f,
) {
  const g = f || (v => v[2]),
    r = v => ((v = g(v)) === 2 ? 1 : v ? 0 : 2);
  return Array.isArray(s) && s.some((v, i) => i && r(v) < r(s[i - 1])) ? s.slice().sort((x, y) => r(x) - r(y)) : s;
}
/* copies of plan exercises with their sets in order */ function SoI(L) {
  return (L || []).map(e => (e && Array.isArray(e.s) ? Object.assign({}, e, { s: SoT(e.s) }) : e));
}
/* the editor remembers which stored set each row was (index in type order), so a moved row is still compared with its own old one in `PrM` */ const SoO =
  new WeakMap();
function SoP(L) {
  const R = SoI(L);
  R.forEach(e => (e.s || []).forEach((s, j) => SoO.set(s, j)));
  return R;
}
/* the marks do not survive JSON (draft, «undo»): saved beside it and put back */ function SoM(L) {
  return (L || []).map(e => (e.s || []).map(s => SoO.get(s) ?? -1));
}
function SoU(L, M) {
  Array.isArray(M) &&
    (L || []).forEach((e, i) => (e.s || []).forEach((s, j) => Array.isArray(M[i]) && M[i][j] >= 0 && SoO.set(s, M[i][j])));
}
/* active workout: rows of the screen by type. Moves only screen rows (t.so), pending sets and their plan slots; logged sets stay in logged order */ function SoR(
  t,
  x,
  dry,
) {
  if (o._sot) return !1;
  const D = t.sets.filter(s => s[0] === x),
    P = pa(t, x),
    n = D.length,
    c = t.plan && t.plan.find(p => p.x === x),
    L = SoL(t, x, n, P.length),
    N = SoT(L, j => (j < n ? D[j][3] : P[j - n].t));
  if (N === L || dry) return N !== L;
  const q = N.filter(j => j >= n),
    S = c && c.s.slice();
  t.so[x] = D.map((s, j) => N.indexOf(j));
  t.rd[x] = q.map(j => P[j - n]);
  S && S.length === n + P.length && (c.s = S.slice(0, n).concat(q.map(j => S[j])));
  const m = t.rd[x][0],
    h = pn(x);
  /* the next set is the same → its draft stays: a superset keeps the typed weight only there */
  m && m !== P[0] && ((h.w = m.w), (h.r = m.r), (h.wu = m.t || 0));
}
/* the type of a set is chosen by 1–3 taps on the same number: the rows move a second after the last tap, never under the finger or an open keyboard */ let SoD = 0;
["touchstart", "touchend", "touchcancel"].forEach(e =>
  document.addEventListener(e, t => (SoD = t.touches.length), { passive: !0, capture: !0 }),
);
function SoW() {
  clearTimeout(o._sot);
  o._sot = setTimeout(() => {
    const e = document.activeElement;
    if (SoD || (e && /^(INPUT|TEXTAREA)$/.test(e.tagName))) return SoW();
    o._sot = 0;
    /* nothing to move → no re-render */
    if (o.pe && w("#sheetBody .pitem")) o.pe.items.some(i => SoT(i.s) !== i.s) && (Et(), Dt());
    else if (o.act && o.act.order.some(x => !ce(o.ex[x]) && SoR(o.act, x, 1))) ((o._keep = Date.now()), A());
  }, 1100);
}
function Ap(t, e, n, s) {
  SoR(t, e);
  const i = pa(t, e),
    l = Z(),
    r = h => (qt() ? String(Math.round(bt(h) * 2) / 2) : String(Fn(bt(h))));
  let c = 0;
  const p = h => (h === 1 ? a("Р") : h === 2 ? a("П") : String(++c)),
    d = (h, m, f, b, v, x) =>
      '<div class="wrow t' +
      b +
      (v ? " done" : "") +
      '" data-sw="' +
      e +
      ":" +
      h +
      '" data-swr="sdup"><button class="wsn" data-a="srt" data-x="' +
      e +
      ":" +
      h +
      '" aria-label="' +
      a("Тип подхода") +
      '">' +
      p(b) +
      '</button><div class="wst"><button data-a="srw" data-x="' +
      e +
      ":" +
      h +
      ':-1" aria-label="' +
      a("Меньше вес") +
      '">−</button><label class="wl"><input class="wsv" data-sv="' +
      e +
      ":" +
      h +
      ':w" inputmode="decimal" value="' +
      r(m) +
      '" style="width:' +
      (r(m).length + 0.9) +
      'ch" aria-label="' +
      a("Вес") +
      ", " +
      l +
      '"><small>' +
      l +
      '</small><i class="wlb" aria-hidden="true">' +
      WLb(r(m)) +
      '</i></label><button data-a="srw" data-x="' +
      e +
      ":" +
      h +
      ':1" aria-label="' +
      a("Больше вес") +
      '">+</button></div><div class="wst"><button data-a="srr" data-x="' +
      e +
      ":" +
      h +
      ':-1" aria-label="' +
      a("Минус повтор") +
      '">−</button><label><input class="wsv" data-sv="' +
      e +
      ":" +
      h +
      ':r" inputmode="numeric" value="' +
      f +
      '" style="width:' +
      (String(f).length + 0.9) +
      'ch" aria-label="' +
      a("Повторы") +
      '"><small>' +
      a("повт.") +
      '</small></label><button data-a="srr" data-x="' +
      e +
      ":" +
      h +
      ':1" aria-label="' +
      a("Плюс повтор") +
      '">+</button></div><button class="wck" data-a="sck" data-x="' +
      e +
      ":" +
      h +
      '" aria-pressed="' +
      v +
      '" aria-label="' +
      a(v ? "Отменить подход" : "Подход сделан") +
      '">✓</button></div>';
  let u =
    '<div class="wsplan"><b>' +
    a(s ? "План" : "Подходы") +
    DbL(o.ex[e]) +
    "</b><span>" +
    a("отдых") +
    " ⏱ " +
    St(o.restSec) +
    '</span></div><div class="wrows">';
  return (
    SoL(t, e, n.length, i.length).forEach(m => {
      const h = m < n.length ? n[m] : null,
        q = h ? null : i[m - n.length];
      h ? (u += d(m, h[1], h[2], h[3] || 0, !0, t.sets.indexOf(h))) : q && (u += d(m, q.w, q.r, q.t || 0, !1));
    }),
    (u +=
      "</div>" +
      (o._sdel && o._sdel.x === e ? '<button class="wsundo" data-a="sundo">↩ ' + a("Вернуть удалённый подход") + "</button>" : "") +
      (n.length
        ? '<button class="wscl" data-a="setc" data-x="' +
          t.sets.indexOf(n[n.length - 1]) +
          '">💬 ' +
          a("Комментарий к подходу") +
          "</button>"
        : "") +
      (n.length + i.length ? "" : '<button class="wsadd" data-a="sadd" data-x="' + e + '">+ ' + a("Подход") + "</button>") +
      ('<div class="wshint">' +
        a("Цветной номер — тип подхода, нажмите, чтобы сменить. ✓ — подход сделан.") +
        "<br>→ " +
        a("Смахните вправо — добавить подход") +
        "<br>← " +
        a("Смахните влево — удалить подход") +
        "</div>")),
    u
  );
}
function ArC(e, l, p, j, d, nc, t) {
  const R = p[j],
    ov = +R.w || 0;
  R.w = d;
  if (R.t || Math.abs(ov - d) < 1e-6) return;
  const P = e.plan && e.plan.find(x => x.x === l);
  for (let k = j + 1; k < p.length; k++) {
    const q = p[k];
    if (q.t) continue;
    if (e.from && P && P.s[nc + k] && P.s[nc + k][0] > 0) continue;
    if (Math.abs((+q.w || 0) - ov) > 1e-6) break;
    q.w = d;
    const I = document.querySelector('input.wsv[data-sv="' + l + ":" + (nc + k) + ':w"]');
    if (I && I !== t) {
      I.value = t.value;
      I.style.width = Math.max(1, String(t.value).length) + 0.9 + "ch";
      const b = I.parentNode && I.parentNode.querySelector(".wlb");
      b && (b.textContent = WLb(t.value));
    }
  }
}
function Ar(t) {
  const e = o.act;
  if (!e || !t.dataset.sv) return;
  const [n, s, i] = t.dataset.sv.split(":"),
    l = +n,
    r = +s,
    c = e.sets.filter(u => u[0] === l),
    p = pa(e, l);
  let d = parseFloat(String(t.value).replace(",", "."));
  isFinite(d) &&
    (i === "w"
      ? ((d = dn(l, () => Math.min(1e3, Math.max(0, Math.round(Jn(d) * 1e3) / 1e3)))),
        r < c.length ? (c[r][1] = d) : p[r - c.length] && ArC(e, l, p, r - c.length, d, c.length, t))
      : ((d = Math.min(200, Math.max(0, Math.round(d)))), r < c.length ? (c[r][2] = d) : p[r - c.length] && (p[r - c.length].r = d)),
    It());
}
function WPr(t, n) {
  const O = t.order || [];
  let D = 0,
    T = 0,
    F = 0;
  O.forEach(r => {
    const c = n.get(r) || [],
      h = t.plan ? t.plan.find(b => b.x === r) : null;
    h ? ((T += h.s.length), (D += Math.min(c.length, h.s.length)), c.length >= h.s.length && F++) : (D += c.length);
  });
  const i = O.indexOf(o.openEx),
    k = i >= 0 ? i + 1 : Math.min(F + 1, O.length);
  /* owner 12.12: «Вправа 1/2 · 1/5 підх.» — no «з/из/of» (in caps «З» read as «3») */ return (
    (O.length ? a("Упражнение") + "\u00a0" + k + "/" + O.length + " · " : "") + (T ? D + "/" + T : D) + "\u00a0" + a(" подх.").trim()
  );
}
function Ep() {
  const t = o.act,
    e = ye(t.sets, t.bw),
    n = Qn(t.sets),
    s = Wt(t.sets),
    i = Le([...s.values()]);
  let l =
    '<div class="wbar' +
    (t.pa ? " paused" : "") +
    '"><div><div style="display:flex;align-items:center;gap:10px"><div class="timer" id="elapsed">' +
    V(Oa(t)) +
    '</div><button class="pauseb pzi' +
    (t.pa ? " on" : "") +
    '" data-a="pause" aria-label="' +
    (t.pa ? a("Продолжить") : a("Пауза")) +
    '">' +
    (t.pa
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14" y="4" width="4.5" height="16" rx="1.2"/></svg>') +
    "</button>" +
    (ci[di()]
      ? '<button class="hq" style="width:30px;height:30px;font-size:15px" data-a="help" data-x="t:' +
        di() +
        '" aria-label="' +
        a("Как пользоваться") +
        '">?</button>'
      : "") +
    '</div><div class="live">' +
    (t.pa ? "⏸ " + (x => x.charAt(0).toUpperCase() + x.slice(1))(a("пауза")) : WPr(t, n)) +
    '<span id="kcalLive">' +
    (o.bw ? " · " + vi(ca(t)) : "") +
    '</span></div></div><div class="sum"><b>' +
    oe(e.t) +
    " " +
    Z() +
    a("</b>общий тоннаж · ") +
    e.n +
    a(" подх.") +
    (i ? a("<br>средний отдых ") + St(i.avg) : "") +
    '</div><div id="restSlot"></div></div><button class="wtitle' +
    (t.pname ? "" : " empty") +
    '" data-a="ren" data-x="act">' +
    (t.pname ? y(t.pname) : a("Добавить название тренировки")) +
    Fa +
    "</button>" +
    (t.who
      ? '<div class="clwho">🏋️ ' + a("Тренировка с клиентом") + ": <b>" + y(t.who) + "</b> · " + a("отчёт сохранится у клиента") + "</div>"
      : "") +
    (o._sdel && o._sdel.x !== o.openEx
      ? '<button class="wsundo" style="margin:0 0 8px" data-a="sundo">↩ ' +
        a("Вернуть удалённый подход") +
        " · " +
        y(o.ex[o._sdel.x] || "") +
        "</button>"
      : "") +
    '<div class="stack">';
  for (const r of t.order) {
    {
      const b = $n(t, r);
      if (b) {
        b.members[0] === r && (l += Mp(t, b, n, s));
        continue;
      }
    }
    Yt = Xt(r);
    const c = n.get(r) || [],
      p = ye(c, t.bw),
      d = o.openEx === r,
      u = pn(r),
      h = t.plan ? t.plan.find(b => b.x === r) : null,
      m = h ? h.s.filter(b => !b[2]).length : 0,
      f = $n(t, r);
    ((l +=
      '<article class="ex' +
      (d ? " open" : "") +
      (f ? " ss" : "") +
      '" data-ex="' +
      r +
      '"><header data-a="open" data-x="' +
      r +
      '" aria-expanded="' +
      d +
      '"><h3>' +
      (f ? '<span class="sst">' + SsN(f.size) + " " + f.letter + " · " + f.pos + "/" + f.size + "</span><br>" : "") +
      y(o.ex[r]) +
      (d
        ? '<button class="exren" data-a="ren" data-x="ex:' + r + '" aria-label="' + a("Переименовать упражнение") + '">' + Fa + "</button>"
        : "") +
      '</h3><span class="meta' +
      (h && c.length >= h.s.length ? " done" : "") +
      '">' +
      (ce(o.ex[r])
        ? c.length
          ? a("выполнено") + " ✓"
          : a("кардио")
        : h
          ? Math.min(c.length, h.s.length) + a(" из ") + h.s.length + a(" подх.") + (c.length >= h.s.length ? " ✓" : "")
          : c.length
            ? p.n + a(" раб. подх.")
            : a("нет подходов")) +
      "</span>" +
      (!d && h && h.s.length
        ? '<i class="exbar"><b style="width:' + Math.round(Math.min(1, c.length / h.s.length) * 100) + '%"></b></i>'
        : "") +
      "</header>"),
      d &&
        (l +=
          '<div class="exhb"><button data-a="aswap" data-x="' +
          r +
          '">🔄 ' +
          a("Заменить") +
          "</button>" +
          (ql(o.ex[r])
            ? '<button data-a="biofor" data-x="' +
              ql(o.ex[r]) +
              "|" +
              y(String(o.ex[r]).slice(0, 80)) +
              '">🧬 ' +
              a("Техника") +
              "</button>"
            : "") +
          Sp(t, r) +
          "</div>" +
          KbB(o.ex[r], t)),
      d && ce(o.ex[r])
        ? (l +=
            '<div class="body">' +
            Mr(t, r) +
            zn(t.pc && t.pc[r], "coach") +
            (h && h.c ? '<div class="cardio-t">' + y(h.c) + "</div>" : "") +
            (c.length
              ? '<div class="pct-msg">✓ ' +
                a("Кардио выполнено") +
                '</div><button class="link" data-a="undo" data-x="' +
                r +
                '">' +
                a("Отменить") +
                "</button>"
              : '<button class="btn primary wide" data-a="cdone" data-x="' + r + '">✓ ' + a("Кардио выполнено") + "</button>") +
            "</div>")
        : d
          ? (l +=
              '<div class="body">' +
              Mr(t, r) +
              Sn(o.ex[r], (u && +u.w) || (c.length ? c[c.length - 1][1] : 0), t.bw) +
              zn(t.pc && t.pc[r], "coach") +
              Ap(t, r, c, h) +
              ki(c) +
              '<textarea class="cin" style="margin:12px 0 0" rows="1" id="exn" data-x="' +
              r +
              '" maxlength="300" placeholder="' +
              a("Заметка к упражнению: самочувствие, техника…") +
              '" aria-label="' +
              a("Заметка к упражнению") +
              '">' +
              y((t.notes && t.notes[r]) || "") +
              "</textarea>" +
              (() => {
                const b = h && h.s.length > 0 && c.length >= h.s.length,
                  v = a("Завершить упражнение");
                if (!b)
                  return (
                    '<div class="actions" style="display:block">' +
                    ('<button class="btn wide" style="width:100%" data-a="exdone" data-x="' + r + '">' + v + "</button>") +
                    (f
                      ? '<button class="btn wide ssround" style="width:100%;margin-top:8px" data-a="sround" data-x="' +
                        r +
                        '"><i class="chn">⛓</i> ' +
                        a("Записать круг") +
                        " · " +
                        f.size +
                        " " +
                        a(f.size < 5 ? "упражнения" : "упражнений") +
                        '</button><div class="pct-msg" style="margin-top:6px">' +
                        a("Один подход в каждом упражнении суперсета: вес и повторы — из полей каждого упражнения или из плана") +
                        "</div>"
                      : "") +
                    "</div>"
                  );
                const x = ls(t, r);
                return (
                  '<div class="goaldone">✓ ' +
                  a("Цель по плану выполнена") +
                  '</div><div class="actions" style="display:block"><button class="btn primary wide" style="width:100%" data-a="exdone" data-x="' +
                  r +
                  '">' +
                  (x != null ? a("Завершить упражнение") + " → " + y(o.ex[x]) : a("Все упражнения выполнены — завершить тренировку")) +
                  "</button></div>"
                );
              })() +
              "</div>")
          : (l +=
              (ce(o.ex[r])
                ? ""
                : '<div class="sets">' +
                  dr(c, s, 1, h && h.s) +
                  "</div>" +
                  (c.length ? '<div style="padding:0 16px 14px">' + ne(c, s, t.bw) + "</div>" : "")) +
              (t.notes && t.notes[r] ? '<div style="padding:0 16px 14px">' + zn(t.notes[r], "me") + "</div>" : "")),
      (l += "</article>"),
      (Yt = null));
  }
  return (
    (Yt = null),
    (l += a('<button class="addex" data-a="addex">+ Добавить упражнение</button>')),
    (l +=
      '<button class="' +
      (t.sets.length ? "btn primary wide" : "wcancel") +
      '" data-a="finish" style="margin-top:6px">' +
      (o.confirm === "finish"
        ? t.sets.length
          ? a("Нажмите ещё раз, чтобы завершить")
          : a("Нажмите ещё раз, чтобы отменить")
        : t.sets.length
          ? a("Завершить тренировку")
          : a("Отменить тренировку")) +
      "</button></div>"),
    l
  );
}
function Er(t) {
  const e = ye(t.sets, t.bw),
    n = Qn(t.sets),
    s = new Date(t.s),
    i = [...n.keys()].map(l => y(o.ex[l] || "?")).join(", ");
  return (
    '<button class="hist" data-a="wk" data-x="' +
    y(t.id) +
    '"><div class="d"><span class="num">' +
    s.getDate() +
    "</span><small>" +
    ie[s.getMonth()] +
    '</small></div><div style="min-width:0"><div class="names">' +
    (t.pname ? "<b>" + y(t.pname) + "</b> · " : "") +
    i +
    '</div><div class="sub">' +
    So[s.getDay()] +
    " · " +
    st((t.e || t.s) - t.s) +
    a(" мин · ") +
    e.n +
    a(" раб. подходов") +
    (ca(t) != null ? " · " + vi(ca(t)) : "") +
    '</div></div><div class="t"><span class="num">' +
    oe(e.t) +
    "</span><small>" +
    Z() +
    "</small></div></button>"
  );
}
