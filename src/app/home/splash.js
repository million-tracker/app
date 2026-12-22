let B = !1;
try {
  B = navigator.webdriver && !localStorage.getItem("tb_splash_force");
} catch {}
try {
  const E = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  (E && E.type === "reload" && (B = !0),
    sessionStorage.getItem("tb_spl") && (B = !0),
    localStorage.getItem("tb_actm") && (B = !0),
    sessionStorage.setItem("tb_spl", "1"));
} catch {}
/* owner 12.12: the splash plays once a day (local date of the phone); tb_splash_force=1 always shows it */ try {
  const D = new Date().toDateString();
  (B || localStorage.getItem("tb_splash_force") || localStorage.getItem("tb_spl_day") !== D || (B = !0),
    B || localStorage.setItem("tb_spl_day", D));
} catch {}
if (B) return;
/* Splash (owner 29.11): M is laser-engraved (outline), flash; barbell parts appear, plates slide on one pair after another; MILLION by letters; SET TRACKER / FITNESS ASSISTANT; AI behind the two lower lines (dim backlight -> thin gold outline). Vector, realtime canvas, theme colours via __tc/__tr. */
const IVS = document.documentElement.getAttribute("data-brand") === "ivory",
  ht = window.Telegram && Telegram.WebApp,
  Q = E => {
    try {
      ht && ht.HapticFeedback && ht.HapticFeedback.impactOccurred(E);
    } catch {}
  },
  g = document.createElement("div");
((g.id = "splash"),
  (g.style.cssText =
    "position:fixed;inset:0;z-index:99999;background:" +
    (IVS ? "#F6F0E1" : "#07080A") +
    ";transition:opacity .45s ease;touch-action:none;overflow:hidden;contain:strict"),
  (document.body || document.documentElement).appendChild(g));
const dpr = Math.min(2, window.devicePixelRatio || 1),
  CW = Math.round((innerWidth || 390) * dpr),
  CH = Math.round((innerHeight || 844) * dpr),
  cv = document.createElement("canvas");
((cv.width = CW), (cv.height = CH), (cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%"), g.appendChild(cv));
const c = cv.getContext("2d");
const Lt = Math.min(CW / 1100, CH / 1500),
  Ox = CW / 2 - 540 * Lt,
  Oy = CH * 0.5 - 910 * Lt,
  CX = 540,
  MY = 1120,
  FONT = 'Inter,-apple-system,"SF Pro Display","Helvetica Neue",Arial,sans-serif';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  kk = (t, a, b) => cl((t - a) / (b - a)),
  sm = v => v * v * (3 - 2 * v),
  eo = p => 1 - Math.pow(1 - p, 3);
let Us = 7;
const hsh = n => {
  n = Math.sin(n * 127.1) * 43758.5453;
  return n - Math.floor(n);
};
const rr = (x, y, w, h, r) => {
  (c.beginPath(), c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h));
};
const gold = (y0, y1) => {
  const q = c.createLinearGradient(0, y0, 0, y1);
  return (
    q.addColorStop(0, __tc("FBEBB4")),
    q.addColorStop(0.28, __tc("E6C463")),
    q.addColorStop(0.6, __tc("C79A2E")),
    q.addColorStop(1, __tc("8C6614")),
    q
  );
};
const edge = IVS ? "#F6F0E1" : "#000",
  ink = IVS ? "#1B160C" : "#000";
/* barbell geometry (source units of the logo drawing; placed at 90,458 with scale .7377) */
const BX = 90,
  BY = 458,
  BS = 0.7377,
  SLEEVE = [
    [62, 380],
    [840, 1158],
  ],
  PL = [
    [
      [296, 376, 266, 580],
      [844, 924, 266, 580],
    ],
    [
      [210, 279, 312, 534],
      [940, 1010, 312, 534],
    ],
    [
      [138, 196, 350, 494],
      [1022, 1080, 350, 494],
    ],
  ],
  DIAG = [
    [372, 262],
    [826, 525],
    [823, 571],
    [393, 321],
  ];
/* M: the logo path, drawn in design units (x 33..67 -> 402..676) */
const MP = [
    [33, 52],
    [33, 22],
    [42.5, 22],
    [50, 34.5],
    [57.5, 22],
    [67, 22],
    [67, 52],
    [58.4, 52],
    [58.4, 36.5],
    [52.1, 46.7],
    [47.9, 46.7],
    [41.6, 36.5],
    [41.6, 52],
  ].map(([x, y]) => [402.1 + (x - 33) * 8.06, 505.2 + (y - 22) * 8.06]),
  MSEG = [],
  MCUM = [0];
for (let i = 0; i < MP.length; i++) {
  const A = MP[i],
    Bp = MP[(i + 1) % MP.length],
    l = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]);
  (MSEG.push(l), MCUM.push(MCUM[i] + l));
}
const MTL = MCUM[MP.length];
const mpt = d => {
  d = cl(d, 0, MTL);
  let i = 0;
  while (i < MP.length - 1 && MCUM[i + 1] < d) i++;
  const q = (d - MCUM[i]) / MSEG[i],
    A = MP[i],
    Bp = MP[(i + 1) % MP.length];
  return [A[0] + (Bp[0] - A[0]) * q, A[1] + (Bp[1] - A[1]) * q];
};
const mpath = () => {
  c.beginPath();
  MP.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};
/* timeline (seconds at full speed) */
const FADE = 0.4,
  MD0 = 0.4,
  MDD = 1,
  TE = MD0 + MDD,
  C0 = 2,
  P0 = 3,
  PS = 0.3,
  PD = 0.42,
  M0 = 4.4,
  S0 = 5.25,
  F0 = 5.6,
  A0 = 5.7,
  AD = 1.2,
  D0 = 6.5,
  DD = 0.9,
  END = 8.6;
const SP = 1;
c.font = "900 196px " + FONT;
const ML = (() => {
  c.font = "900 196px " + FONT;
  const ws = [..."MILLION"].map(ch => c.measureText(ch).width),
    tw = ws.reduce((a, b) => a + b, 0) + 18 * 6;
  let p = CX - tw / 2;
  return {
    ws,
    tw,
    pos: ws.map(w => {
      const q = p;
      p += w + 18;
      return q;
    }),
  };
})();
const spaced = (txt, font, sp) => {
    c.font = font;
    const ws = [...txt].map(ch => c.measureText(ch).width),
      tw = ws.reduce((a, b) => a + b, 0) + sp * (txt.length - 1);
    let p = CX - tw / 2;
    return {
      ws,
      tw,
      pos: ws.map(w => {
        const q = p;
        p += w + sp;
        return q;
      }),
    };
  },
  SL = spaced("SET TRACKER", "700 54px " + FONT, 17),
  FL = spaced("FITNESS ASSISTANT", "600 60px " + FONT, 17);
const SY = MY + 98,
  FY = MY + 196,
  silver = (y0, y1) => {
    const q = c.createLinearGradient(0, y0, 0, y1);
    return (
      IVS
        ? (q.addColorStop(0, "#3A3326"), q.addColorStop(1, "#16130E"))
        : (q.addColorStop(0, "#FFFFFF"), q.addColorStop(0.55, "#E4E6EA"), q.addColorStop(1, "#B9BEC7")),
      q
    );
  };
/* AI: pre-rendered dim backlight (shadow only, no filter() so it also works in WebKit) */
const AGA = new Path2D(
    "M0 0H455L528 245H1026L1097 0H1565L1060 1490H500ZM624 565 628 578C682 758 732 932 781 1113C829 932 878 758 930 578L934 565Z",
  ),
  AGI = new Path2D("M496 1490H80V0H496Z"),
  AGS = 0.214844,
  AGW = 0,
  AGX = (-(1565 + 576) * AGS) / 2,
  aiGlyph = k => {
    (k(AGA, AGX), k(AGI, AGX + 1565 * AGS));
  };
const AIL = document.createElement("canvas");
((AIL.width = Math.round(900 * Lt)), (AIL.height = Math.round(620 * Lt)));
{
  const a = AIL.getContext("2d");
  a.setTransform(Lt, 0, 0, Lt, 0, 0);
  a.font = "900 440px " + FONT;
  a.textAlign = "center";
  a.shadowColor = "rgba(" + __tr("E6C463") + ",.9)";
  a.shadowBlur = 60 * Lt;
  a.shadowOffsetX = 6e3 * Lt;
  a.fillStyle = "#000";
  aiGlyph((p, x) => {
    (a.save(), a.translate(450 - 6e3 + x, 470), a.scale(AGS, -AGS), a.fill(p), a.restore());
  });
}
const plate = (x0, x1, y0, y1, dx, al) => {
  if (al <= 0) return;
  (c.save(),
    (c.globalAlpha = al),
    c.translate(dx, 0),
    rr(x0, y0, x1 - x0, y1 - y0, 22),
    (c.fillStyle = gold(y0, y1)),
    c.fill(),
    c.save(),
    rr(x0, y0, x1 - x0, y1 - y0, 22),
    c.clip(),
    (c.fillStyle = "rgba(" + __tr("FFFAE1") + ",.5)"),
    c.fillRect(x0, y0, x1 - x0, 5),
    (c.fillStyle = "rgba(" + __tr("462D05") + ",.32)"),
    c.fillRect((x0 + x1) / 2 - 4, y0 + (y1 - y0) * 0.12, 8, (y1 - y0) * 0.76));
  const q = c.createLinearGradient(x0, 0, x1, 0);
  (q.addColorStop(0, "rgba(255,255,255,.16)"),
    q.addColorStop(1, "rgba(0,0,0,.3)"),
    (c.fillStyle = q),
    c.fillRect(x0, y0, x1 - x0, y1 - y0),
    c.restore(),
    rr(x0, y0, x1 - x0, y1 - y0, 22),
    (c.lineWidth = 7),
    (c.strokeStyle = edge === ink ? ink : ink),
    c.stroke(),
    c.restore());
};
const bell = t => {
  (c.save(), c.translate(BX, BY), c.scale(BS, BS));
  const fi = sm(kk(t, C0, C0 + 0.8)),
    tp = P0 + 2 * PS + PD,
    fe = sm(kk(t, tp, tp + 0.35));
  if (fi > 0) {
    /* sleeves: inner part fades out once the plates are on; end caps stay */ const sl = (x0, x1, cap) => {
      (c.save(),
        (c.globalAlpha = fi * (cap ? 1 : 1 - fe)),
        rr(x0, 392, x1 - x0, 60, 14),
        (c.fillStyle = gold(392, 452)),
        c.fill(),
        (c.lineWidth = 7),
        (c.strokeStyle = ink),
        c.stroke(),
        c.restore());
    };
    (sl(62, 380, 0), sl(840, 1158, 0), sl(62, 138, 1), sl(1080, 1158, 1));
    (c.save(),
      (c.globalAlpha = fi),
      c.beginPath(),
      DIAG.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))),
      c.closePath(),
      (c.fillStyle = gold(262, 571)),
      c.fill(),
      (c.lineJoin = "round"),
      (c.lineWidth = 7),
      (c.strokeStyle = ink),
      c.stroke(),
      c.restore());
  }
  PL.forEach((pr, i) => {
    const t1 = P0 + i * PS,
      u = kk(t, t1, t1 + PD),
      e = eo(u),
      off = (1 - e) * 460,
      al = Math.min(1, u * 4);
    (plate(...pr[0], -off, al), plate(...pr[1], off, al));
  });
  c.restore();
};
let fired = {};
const hap = (k, t, ts, lvl) => {
  if (!fired[k] && t >= ts) {
    fired[k] = 1;
    Q(lvl);
  }
};
function draw(t) {
  (c.setTransform(1, 0, 0, 1, 0, 0),
    c.clearRect(0, 0, CW, CH),
    c.setTransform(Lt, 0, 0, Lt, Ox, Oy),
    (c.lineJoin = "round"),
    (c.lineCap = "round"));
  /* AI */
  if (t > A0) {
    const e = sm(kk(t, A0, A0 + AD)),
      d = sm(kk(t, D0, D0 + DD)),
      sc = 1 - 0.32 * d,
      by = MY + 307 - 75 * d;
    (c.save(), c.translate(CX, by), c.scale(sc, sc));
    if (d < 1) {
      ((c.globalAlpha = 0.8 * e * (1 - d)), c.drawImage(AIL, -450, -470, 900, AIL.height / Lt));
    }
    if (d > 0) {
      ((c.globalAlpha = d),
        (c.lineWidth = 4 / sc / AGS),
        (c.strokeStyle = IVS ? __tc("A9801F") : __tc("E6C463")),
        aiGlyph((p, x) => {
          (c.save(), c.translate(x, 0), c.scale(AGS, -AGS), c.stroke(p), c.restore());
        }));
    }
    c.restore();
  }
  /* MILLION */
  [..."MILLION"].forEach((ch, i) => {
    const u = kk(t, M0 + i * 0.09, M0 + i * 0.09 + FADE);
    if (u <= 0) return;
    const b = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2),
      y = MY + (1 - b) * 70;
    (c.save(),
      (c.globalAlpha = Math.min(1, u * 3)),
      (c.font = "900 196px " + FONT),
      (c.textAlign = "left"),
      (c.textBaseline = "alphabetic"),
      (c.lineWidth = 12),
      (c.strokeStyle = edge),
      c.strokeText(ch, ML.pos[i], y),
      (c.fillStyle = silver(y - 150, y)),
      c.fillText(ch, ML.pos[i], y),
      c.restore());
  });
  /* lines */
  {
    const u = sm(kk(t, S0, S0 + 0.5));
    if (u > 0) {
      (c.save(),
        (c.globalAlpha = u),
        c.translate(0, (1 - u) * 8),
        (c.font = "700 54px " + FONT),
        (c.textAlign = "left"),
        (c.fillStyle = silver(SY - 44, SY)),
        [..."SET TRACKER"].forEach((ch, i) => c.fillText(ch, SL.pos[i], SY)));
      const a = CX - SL.tw / 2 - 34,
        b = CX + SL.tw / 2 + 34,
        Lw = ML.tw / 2 + 6 - SL.tw / 2 - 34;
      let q = c.createLinearGradient(a - Lw, 0, a, 0);
      (q.addColorStop(0, "rgba(" + __tr("D9B44A") + ",0)"),
        q.addColorStop(1, __tc("D9B44A")),
        (c.fillStyle = q),
        c.fillRect(a - Lw, SY - 20, Lw, 3),
        (q = c.createLinearGradient(b, 0, b + Lw, 0)),
        q.addColorStop(0, __tc("D9B44A")),
        q.addColorStop(1, "rgba(" + __tr("D9B44A") + ",0)"),
        (c.fillStyle = q),
        c.fillRect(b, SY - 20, Lw, 3),
        c.restore());
    }
  }
  {
    const u = sm(kk(t, F0, F0 + 0.6));
    if (u > 0) {
      (c.save(),
        (c.globalAlpha = u),
        c.translate(0, (1 - u) * 8),
        (c.font = "600 60px " + FONT),
        (c.textAlign = "left"),
        (c.fillStyle = (() => {
          const q = c.createLinearGradient(0, FY - 48, 0, FY);
          return (q.addColorStop(0, __tc("F4DE97")), q.addColorStop(1, __tc("B8902C")), q);
        })()),
        [..."FITNESS ASSISTANT"].forEach((ch, i) => c.fillText(ch, FL.pos[i], FY)),
        c.restore());
    }
  }
  bell(t);
  /* M: laser outline, flash, fill */
  {
    const tr = kk(t, MD0, TE),
      dEnd = MTL * tr,
      fa = sm(kk(t, TE, TE + 0.08)),
      oa = 1 - sm(kk(t, TE, TE + 0.2));
    if (t >= MD0 && oa > 0) {
      (c.save(), (c.globalAlpha = oa), c.beginPath(), c.moveTo(...mpt(0)));
      for (let i = 1; i < MP.length && MCUM[i] < dEnd; i++) c.lineTo(...MP[i]);
      c.lineTo(...mpt(dEnd));
      ((c.shadowColor = "rgba(" + __tr("FFC83C") + ",.9)"),
        (c.shadowBlur = 22 * Lt),
        (c.strokeStyle = IVS ? __tc("A9801F") : __tc("F4DE97")),
        (c.lineWidth = 4),
        c.stroke());
      if (tr < 1) {
        ((c.shadowBlur = 0), c.beginPath());
        const h0 = Math.max(0, dEnd - 140);
        c.moveTo(...mpt(h0));
        for (let i = 1; i < MP.length; i++) MCUM[i] > h0 && MCUM[i] < dEnd && c.lineTo(...MP[i]);
        (c.lineTo(...mpt(dEnd)), (c.strokeStyle = IVS ? "#7A5A12" : __tc("FFF8DC")), (c.lineWidth = 7), c.stroke());
      }
      c.restore();
    }
    if (fa > 0) {
      (c.save(),
        (c.globalAlpha = fa),
        mpath(),
        (c.lineWidth = 9),
        (c.strokeStyle = edge),
        c.stroke(),
        (c.fillStyle = silver(505, 749)),
        c.fill(),
        c.restore());
    }
    if (t >= TE) {
      const fw = Math.exp(-(t - TE) * 4.5),
        cx = CX,
        cy = 627;
      (c.save(), (c.globalAlpha = fw), mpath(), (c.fillStyle = IVS ? __tc("E6C463") : "#fff"), c.fill());
      const q = c.createRadialGradient(cx, cy, 0, cx, cy, 460);
      (q.addColorStop(0, "rgba(" + __tr("FFF8DC") + "," + (0.8 * fw).toFixed(3) + ")"),
        q.addColorStop(0.45, "rgba(" + __tr("FFE28C") + "," + (0.3 * fw).toFixed(3) + ")"),
        q.addColorStop(1, "rgba(" + __tr("FFC83C") + ",0)"),
        (c.globalAlpha = 1),
        (c.fillStyle = q),
        c.fillRect(cx - 460, cy - 460, 920, 920),
        c.restore());
    }
    if (t >= MD0 && tr < 1) {
      const T = mpt(dEnd);
      c.save();
      const q = c.createRadialGradient(T[0], T[1], 0, T[0], T[1], 34);
      (q.addColorStop(0, "rgba(255,255,255,1)"),
        q.addColorStop(0.2, "rgba(255,236,190,.95)"),
        q.addColorStop(0.55, "rgba(255,190,90,.35)"),
        q.addColorStop(1, "rgba(255,170,60,0)"),
        (c.fillStyle = q),
        c.fillRect(T[0] - 34, T[1] - 34, 68, 68),
        (c.strokeStyle = IVS ? __tc("A9801F") : __tc("FFE28C")),
        (c.lineWidth = 2));
      const NN = Math.floor((t - MD0) * 120);
      for (let n = Math.max(0, NN - 30); n < NN; n++) {
        const tb = MD0 + n / 120,
          age = t - tb;
        if (age > 0.3) continue;
        const Qp = mpt(MTL * kk(tb, MD0, TE)),
          ang = -Math.PI / 2 + (hsh(n + 3) - 0.5) * 2.8,
          v = 240 + 360 * hsh(n * 3.3),
          px = Qp[0] + Math.cos(ang) * v * age,
          py = Qp[1] + Math.sin(ang) * v * age + 600 * age * age;
        ((c.globalAlpha = 1 - age / 0.3),
          c.beginPath(),
          c.moveTo(px, py),
          c.lineTo(px - Math.cos(ang) * 14, py - Math.sin(ang) * 14 + 4),
          c.stroke());
      }
      c.restore();
    }
  }
  (hap("f", t, TE, "heavy"), PL.forEach((_, i) => hap("p" + i, t, P0 + i * PS + PD, "medium")));
}
let mt = !1,
  raf = 0,
  t0 = 0;
const stopAll = () => {
  cancelAnimationFrame(raf);
};
function en() {
  mt ||
    ((mt = !0),
    (g.style.opacity = "0"),
    (g.style.pointerEvents = "none"),
    setTimeout(() => {
      (stopAll(), g.remove());
    }, 500));
}
window.__splashRender = () => {};
if ((g.addEventListener("pointerdown", en), window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
  (draw(END - 0.2), setTimeout(en, 900));
  return;
}
const step = now => {
  if (mt) return;
  t0 || (t0 = now);
  const t = ((now - t0) / 1e3) * SP;
  (draw(Math.min(t, END)), t >= END + 0.2 ? en() : (raf = requestAnimationFrame(step)));
};
raf = requestAnimationFrame(step);
