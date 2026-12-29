function Vd(t) {
  try {
    B && B.HapticFeedback
      ? t === "tick"
        ? B.HapticFeedback.impactOccurred("light")
        : (B.HapticFeedback.notificationOccurred("success"),
          [300, 600, 900, 1300, 1600].forEach(e =>
            setTimeout(() => {
              try {
                B.HapticFeedback.impactOccurred("heavy");
              } catch {}
            }, e),
          ))
      : navigator.vibrate && navigator.vibrate(t === "tick" ? 40 : [400, 150, 400, 150, 700]);
  } catch {}
}
function wg(t, e) {
  const n = Math.ceil(o.restSec - e);
  if (e < o.restSec) {
    (o.rest.buzz === t && (o.rest.buzz = 0),
      n >= 1 && n <= 3 && o.rest.tick !== t + ":" + n && ((o.rest.tick = t + ":" + n), ar("tick"), Vd("tick")));
    return;
  }
  if (o.rest.buzz !== t && ((o.rest.buzz = t), e - o.restSec < 6)) {
    (ar("end"), Vd("end"));
    const s = w("#rest .rest-in");
    s && (s.classList.remove("ring"), s.offsetWidth, s.classList.add("ring"));
  }
}
/* Lock-screen plan (owner 02.12): during a workout the bot keeps one silent message with the sets still to do (current exercise first), so it shows on the lock screen; sent only when the app is hidden (phone locked): Telegram shows no notification for a message that arrives while the app is open, so the server waits d=15 s before sending; the server keeps the ids (the answer is lost while the phone is locked) and deletes the old copies; the message is deleted when the app is opened again and when the workout ends. Sets are ticked later in the app. */ let LsP0 =
  null;
try {
  LsP0 = JSON.parse(localStorage.getItem("tb_wlm") || "null");
} catch {}
let LsP1 = 0,
  LsP2 = 0;
function LsPv() {
  try {
    LsP0 ? localStorage.setItem("tb_wlm", JSON.stringify(LsP0)) : localStorage.removeItem("tb_wlm");
  } catch {}
}
function LsPt() {
  const t = o.act;
  if (!t || !Array.isArray(t.order)) return "";
  const f = v => {
      const n = Math.round(+v * 100) / 100;
      return Q === "en" ? String(n) : String(n).replace(".", ",");
    },
    Nk = n => (n === 10 ? "🔟" : String(n).replace(/\d/g, d => d + "\uFE0F\u20E3")),
    g = r => {
      const z = [];
      for (const e of r) {
        const k = (+e.w > 0 ? f(e.w) + "×" : "") + e.r,
          p = z[z.length - 1];
        p && p.k === k && +e.w > 0 ? p.n++ : z.push({ k, n: 1 });
      }
      return z.map(e => (e.n > 1 ? e.k + " — " + e.n : e.k)).join(" • ");
    },
    c = t.order.indexOf(o.openEx),
    L = c > 0 ? t.order.slice(c).concat(t.order.slice(0, c)) : t.order,
    out = [];
  for (const x of L) {
    if (!t.plan || !t.plan.find(e => e.x === x)) continue;
    const nm = Nk(out.length + 1) + String(o.ex[x] || "?").slice(0, 60);
    if (ce(o.ex[x])) {
      t.sets.some(e => e[0] === x) || out.push(nm);
      continue;
    }
    const r = pa(t, x);
    r.length && out.push(nm + ":\n" + g(r));
  }
  return out.join("\n").slice(0, 1500);
}
async function LsPs(del, hid) {
  if (!ht || !Ot || !B.initData) return;
  if (del || !o.act) {
    if (!LsP0) return;
    try {
      const r = await LsPf({ del: LsP0.m || 0 });
      r && r.ok && ((LsP0 = null), LsPv());
    } catch {}
    return;
  }
  if (!hid) return;
  const tx = LsPt();
  if (!tx) return;
  LsP0 = { id: o.act.id, m: (LsP0 && LsP0.m) || 0 };
  LsPv();
  try {
    const r = await LsPf({ t: tx, m: LsP0.m, l: Q, d: 10 });
    r && r.ok && r.m && LsP0 && ((LsP0.m = r.m), LsPv());
  } catch {}
}
async function LsPf(b) {
  const n = await fetch(Ot.replace(/\/$/, "") + "/api/wplan", {
    method: "POST",
    keepalive: document.visibilityState === "hidden",
    headers: { "content-type": "text/plain;charset=UTF-8" },
    body: JSON.stringify(Object.assign({ initData: B.initData }, b)),
  });
  return n.ok ? n.json() : null;
}
function LsPq() {
  clearTimeout(LsP2);
  !o.act && LsP0 && (LsP2 = setTimeout(() => LsPs(1), 500));
}
setTimeout(() => {
  try {
    !o.act && LsP0 && LsPs(1);
  } catch {}
}, 6e3);
let Sa = null;
async function Yd() {
  try {
    o.act && !Sa && navigator.wakeLock && document.visibilityState === "visible"
      ? ((Sa = await navigator.wakeLock.request("screen")),
        Sa.addEventListener("release", () => {
          Sa = null;
        }))
      : !o.act && Sa && (Sa.release(), (Sa = null));
  } catch {
    Sa = null;
  }
}
(window.addEventListener("pagehide", () => Ql()),
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      (Ql(), clearTimeout(LsP2), o.act && LsPs(0, 1));
      try {
        (ShQ().length || (As() || {}).rs) && Es(!0);
      } catch {}
      return;
    }
    document.visibilityState === "visible" &&
      (Yd(),
      clearTimeout(LsP2),
      LsP0 && LsPs(1),
      Ot &&
        ht &&
        Zs().then(() => {
          (w("#sheet").hidden && A(), Vc());
          try {
            (ShQ().length || (As() || {}).rs) && Es(!0);
          } catch {}
        }),
      o.act && ts());
  }));
function ts() {
  const t = w("#rest"),
    e = mi(),
    n = (Date.now() - e) / 1e3,
    s = o.act && o.openEx != null && ce(o.ex[o.openEx]) && !o.act.sets.some(r => r[0] === o.openEx);
  o.act && !o.act.pa && e && n <= 1800 && !s && wg(e, n);
  const i = w("#sndBtn");
  if ((i && i.setAttribute("aria-pressed", String(o.snd !== !1)), !o.act || o.act.pa || !e || o.rest.hidden === e || n > 1800 || s)) {
    t.hidden = !0;
    return;
  }
  t.hidden = !1;
  const l = n >= o.restSec;
  ((w("#restTime").textContent = St(n)),
    (w("#restGoal").textContent = "/ " + St(o.restSec)),
    (w("#restLab").textContent = a(l ? "Пора к подходу" : "Отдых")),
    t.firstElementChild.classList.toggle("over", l),
    (w("#restProg").style.width = Math.min(100, (100 * n) / o.restSec) + "%"));
}
function vg() {
  if (o.act) {
    const t = w("#elapsed");
    t && (t.textContent = V(Oa(o.act)));
    const e = w("#kcalLive");
    e && o.bw && (e.textContent = " · " + vi(ca(o.act)));
  }
  o.act && ts();
}
function Pn(t) {
  return dn(t, () => xg(t));
}
