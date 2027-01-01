const rn = [];
let fe = null,
  Qa = 0,
  FeC = 0;
/* FeC = number of the user tap (data-a): a sheet closed by one tap is remembered for «Назад» only when the same tap opens the next sheet (19.12: «Додати в меню», then «Скласти меню» → «Назад» reopened «Додати продукт») */ function qd() {
  const t = w(".panel");
  return { kind: Jt, html: w("#sheetBody").innerHTML, y: t ? t.scrollTop : 0, tab: o.tab, home: o.home, ts: Date.now(), c: FeC };
}
function Bs() {
  try {
    if (!(B && B.BackButton)) return;
    !w("#sheet").hidden || rn.length || w("#bioov") ? B.BackButton.show() : B.BackButton.hide();
  } catch {}
}
function bg() {
  if (w("#bioov")) return;
  /* the first-entry chat goes back by its own steps (home/onb-chat.js) */
  if (ObOn()) return ObBk();
  const t = rn.pop();
  if (!t) {
    ((fe = null), W(), Bs());
    return;
  }
  if (t.kind === "onb") return ObOpen();
  Qa = 1;
  try {
    t.tab && (t.tab !== o.tab || t.home !== o.home) && (w("#sheet").hidden || W(), (o.tab = t.tab), (o.home = t.home), A());
    let e = t.html;
    try {
      if (t.kind === "ghub" && o.gen && o.gen.lock) e = fl(o.gen.lock);
      else if (t.kind === "csedit" && o.cse) e = CsEd();
      else if (t.kind === "cdedit" && o.cd && o.cd.edit) e = Ln();
      else if (ZapVw[t.kind]) e = ZapVw[t.kind]();
      else if (t.kind === "clcard") {
        const s = /id="clcardmark" data-n="([^"]*)"/.exec(t.html);
        if (s) {
          const i = document.createElement("textarea");
          ((i.innerHTML = s[1]), (e = sn(i.value)));
        }
      }
    } catch {
      e = t.html;
    }
    H(e, t.kind);
    const n = w(".panel");
    n && (n.scrollTop = t.y || 0);
  } finally {
    Qa = 0;
  }
  ((fe = null), Bs(), k("light"));
}
function yg() {
  Qa ||
    (fe && Date.now() - fe.ts < 2e3 && fe.c === FeC && (fe.tab !== o.tab || fe.home !== o.home) && w("#sheet").hidden
      ? (rn.push(fe), rn.length > 20 && rn.shift(), (fe = null))
      : fe && Date.now() - fe.ts >= 2e3 && (fe = null),
    setTimeout(Bs, 0));
}
function H(t, e) {
  if (!Qa) {
    const r = !w("#sheet").hidden && Jt,
      c = r && Jt !== (e || null) ? qd() : !r && fe && Date.now() - fe.ts < 2e3 && fe.c === FeC && fe.kind !== (e || null) ? fe : null,
      p = rn.findIndex(d => d.kind === (e || null));
    (p >= 0 ? (rn.length = p) : c && (rn.push(c), rn.length > 20 && rn.shift()), (fe = null));
  }
  const n = Jt,
    s = w("#sheet").hidden || n !== e;
  ((Jt = e || null), (w("#sheetBody").innerHTML = t));
  try {
    e === "gen" && GL();
  } catch (x) {
    console.error(x);
  }
  const i = w("#sheet");
  (s && i.classList.remove("full"), (i.hidden = !1), s && (w(".panel").scrollTop = 0));
  const l = w(".panel");
  (i.classList.add("full"), document.documentElement.classList.add("shopen"));
  try {
    B && B.disableVerticalSwipes && B.disableVerticalSwipes();
  } catch {}
  (B && B.BackButton && B.BackButton.show(), nr(), K0());
}
function W() {
  if (o.lock) return;
  if (Jt === "food" && o._fedit && !W._s) {
    W._s = 1;
    let r0 = 0;
    try {
      r0 = FEs();
    } finally {
      W._s = 0;
    }
    if (r0 === 2 || !Jt) return;
  }
  gi && gi.hide();
  const t = Jt;
  (!Qa && t && !w("#sheet").hidden && (fe = qd()),
    Ql(),
    (w("#sheet").hidden = !0),
    w("#sheet").classList.remove("full"),
    document.documentElement.classList.remove("shopen"));
  try {
    B && B.enableVerticalSwipes && !w("#bioov") && B.enableVerticalSwipes();
  } catch {}
  ((Jt = null),
    (o.confirm = null),
    B && B.BackButton && B.BackButton.hide(),
    nr(),
    (t === "plan" || t === "ppick") && Xl() && (o.tab === "train" || o.tab === "hist") && A());
  setTimeout(() => {
    try {
      ui();
    } catch {}
  }, 450);
}
function mi() {
  const t = o.act;
  if (!t || !t.sets.length) return 0;
  const e = t.sets[t.sets.length - 1];
  return e[4] != null ? t.s + e[4] * 1e3 : 0;
}
let jn = null;
function Wd() {
  try {
    if (!jn) {
      const t = window.AudioContext || window.webkitAudioContext;
      if (!t) return;
      jn = new t();
      try {
        navigator.audioSession && (navigator.audioSession.type = "playback");
      } catch {}
    }
    jn.state === "suspended" && jn.resume();
  } catch {}
}
function Za(t, e, n, s) {
  const i = jn.createOscillator(),
    l = jn.createGain();
  ((i.type = "sine"),
    (i.frequency.value = t),
    l.gain.setValueAtTime(1e-4, e),
    l.gain.exponentialRampToValueAtTime(s, e + 0.02),
    l.gain.exponentialRampToValueAtTime(1e-4, e + n),
    i.connect(l),
    l.connect(jn.destination),
    i.start(e),
    i.stop(e + n + 0.05));
}
function ar(t) {
  if (!(o.snd === !1 || !jn))
    try {
      jn.state === "suspended" && jn.resume();
      const e = jn.currentTime + 0.02;
      t === "tick"
        ? Za(880, e, 0.12, 0.3)
        : (Za(784, e, 0.28, 0.6),
          Za(988, e + 0.25, 0.28, 0.6),
          Za(1319, e + 0.5, 0.6, 0.6),
          Za(784, e + 1.3, 0.28, 0.6),
          Za(988, e + 1.55, 0.28, 0.6),
          Za(1319, e + 1.8, 0.6, 0.6));
    } catch {}
}
