function $d(t, e, n) {
  t = Math.max(0, Math.min(t, document.documentElement.scrollHeight - innerHeight));
  const s = scrollY,
    i = t - s;
  if ((cancelAnimationFrame(wo), yo || Math.abs(i) < 4)) {
    (scrollTo(0, t), n && n());
    return;
  }
  e = e || Math.min(520, 260 + Math.abs(i) * 0.25);
  const l = performance.now(),
    r = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    c = p => {
      const d = Math.min(1, (p - l) / e);
      (scrollTo(0, s + i * r(d)), d < 1 ? (wo = requestAnimationFrame(c)) : n && n());
    };
  wo = requestAnimationFrame(c);
}
const Zl = () => {
  const t = document.querySelector(".wbar");
  return (t ? Math.max(0, t.getBoundingClientRect().bottom) : 0) + 10;
};
function Ja(t, e) {
  if (!t) return;
  const n = t.getBoundingClientRect(),
    s = e === "center" ? scrollY + n.top - (innerHeight - n.height) / 2 : scrollY + n.top - Zl();
  $d(s);
} /* «Завершити вправу» (owner 12.12): the next exercise opens and its header lands under the workout bar. No glide BEFORE the render (it ran to the
   page bottom while the old card was still open, and on iOS the page ended on the bottom of the next card); after it a check puts the header in place
   again (late hints, fonts), unless the user touched the screen meanwhile. */
function ExGo() {
  A._after = 1;
  try {
    A();
  } finally {
    A._after = 0;
  }
  if (o.tab !== "train" || !o.act) return;
  let u = 0;
  const on = () => {
      u = 1;
    },
    ev = ["touchstart", "wheel", "pointerdown"];
  ev.forEach(e => addEventListener(e, on, { passive: !0, once: !0 }));
  const want = () => {
      const l = document.querySelector("article.ex.open");
      if (!l) return null;
      return Math.max(0, Math.min(scrollY + l.getBoundingClientRect().top - Zl(), document.documentElement.scrollHeight - innerHeight));
    },
    fix = () => {
      if (u) return;
      const d = want();
      d != null && Math.abs(d - scrollY) > 3 && (cancelAnimationFrame(wo), scrollTo(0, d));
    },
    d = want();
  d != null &&
    $d(d, 0, () => {
      (fix(),
        setTimeout(() => {
          (fix(), ev.forEach(e => removeEventListener(e, on)));
        }, 450));
    });
}
let tr = null,
  er = null;
const hg = [
  [/хам+ер|хамер|ричаж|рычаж|hammer|lever|тренаж|machine|смит|smith/, "MAC"],
  [/зверх|сверх|верхн|вертикал|pull-?down|lat/, "TOP"],
  [/горизонт|сидяч|сидя|seated|cable row/, "HOR"],
  [/блок|кроссов|cable/, "BLK"],
  [/(^|[^а-яa-z])т[\s-]*тяг|t-?bar/, "TBAR"],
  [/штанг|barbell/, "BAR"],
  [/гантел|dumbb/, "DB"],
  [/тяг|row|pull/, "ROW"],
  [/жим|press/, "PRS"],
  [/лежач|лёжа|лежа|bench/, "BEN"],
  [/накл|incline/, "INC"],
  [/присід|присед|squat/, "SQ"],
  [/випад|выпад|lunge/, "LUN"],
  [/біцеп|бицеп|curl|згинан|сгибан/, "CUR"],
  [/трицеп|tricep|розгин|разгиб/, "TRI"],
  [/плеч|shoulder|(^|\s)мах|raise/, "SHO"],
  [/(^|[^а-яіїєa-z])(ніг|ног|ноги|ніжн)|leg/, "LEG"],
  [/до поясу|до пояса|в нахил|в наклон|bent/, "BNT"],
  [/підлог|пола|полу|floor/, "FLR"],
];
