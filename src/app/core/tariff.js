const RC = () => {
    try {
      return !!(K.owner || K.demo || K.plan === "open" || !K.ready || de("coach") || K.ct || vn().rc || We().length > 0);
    } catch {
      return !1;
    }
  },
  LK = () => !!(K.ready && !K.owner && !K.demo && K.plan === "none"),
  LKF = () => {
    try {
      return !!(o.mp && o.mp.me && o.mp.me.from && Rs());
    } catch {
      return !1;
    }
  },
  HCo = () => {
    try {
      return o.hist.some(h => h && h.from);
    } catch {
      return !1;
    }
  },
  HSh = () => {
    try {
      const t = As();
      return !!(t && t.on);
    } catch {
      return !1;
    }
  };
function LkB(t, e) {
  if (!LK()) return !1;
  let n = !1;
  if (t === "tab") n = (e === "prog" && !Rs()) || (e === "hist" && !Rs() && !HCo() && !HSh()) || (e === "food" && !LKF());
  else if (/^(hday|calopen|clreps)$/.test(t)) n = t === "clreps" || (!Rs() && !(t === "hday" && (HCo() || HSh())));
  else if (t === "homeseg") n = e === "coach" && !RC();
  else if (/^bio(open|for|coach)$/.test(t)) n = !Rs();
  else if (/^(start|genopen|qtrain|gopen2|qfood|calplan|pnew|pedit|mpgenstart|mpcreate)$/.test(t)) n = !0;
  else if (t === "madd") n = !(Rs() && HSh());
  else if (/^(clgen|clplan|cloff)$/.test(t)) n = !RC();
  else if (/^(fkbju|fmenu|fcal|fsec)$/.test(t)) n = !LKF();
  if (!n) return !1;
  try {
    k("light");
  } catch {}
  return (
    H(
      to(
        a(
          "Пробный период закончился — оформите подписку, чтобы продолжить. Без подписки доступны «Найти тренера», планы от вашего тренера и анкета «Оценка состояния» (результат — по подписке).",
        ),
      ),
      "tiers",
    ),
    !0
  );
}
function AcK(t) {
  t =
    " " +
    String(t || "")
      .toLowerCase()
      .replace(/ё/g, "е") +
    " ";
  const p =
      /бол(ит|ел|ьн|ь(?!ш)|и|я|ю)|болі|болить|біль(?!ш)|травм|хруст|щелк|клаца|дискомфорт|ноет|ниет|pain|hurt|ache|injur|discomfort|sore/,
    pn = /(не|ні)\s+(бол|було\s+бол)|без\s+бол|no\s+pain|n.?t\s+hurt|not\s+sore/,
    d = /не\s*(нрав|подоба|люблю|хочу|зашл|зайшл)|ненави|неудоб|незруч|dislike|don.?t\s+like|hate|uncomfortable|awkward/,
    hn = /(не|ні)\s+(тяжел|тяжк|важк|сложн|складн)|not\s+(hard|heavy)/,
    en = /(не|ні)\s+(легк|просто)|not\s+easy/,
    h = /тяжел|тяжк|важк|сложн|складн|не\s+(смог|змог|зміг|дожал|дотис|вытян|витяг)|отказ|відмов|hard|heavy|too\s+much|couldn.?t|failed/,
    e = /легк|легко|изи|просто|можно\s+больше|можна\s+більше|easy|too\s+light|light/;
  return p.test(t) && !pn.test(t)
    ? "pain"
    : d.test(t)
      ? "dis"
      : en.test(t)
        ? "hard"
        : hn.test(t)
          ? "easy"
          : h.test(t)
            ? "hard"
            : e.test(t)
              ? "easy"
              : null;
}
function Acor(t) {
  try {
    if (!t || t.who || t.from || Rs()) return null;
    const n = t.notes || {},
      b = {},
      tx = {};
    for (const x of t.order || []) {
      const c = (
        (n[x] || "") +
        " " +
        t.sets
          .filter(z => z[0] === x && z[5])
          .map(z => z[5])
          .join(" ")
      ).trim();
      if (!c || ce(o.ex[x])) continue;
      const k = AcK(c);
      k && ((b[x] = k), (tx[x] = c.toLowerCase()));
    }
    const ks = Object.keys(b);
    if (!ks.length) return null;
    let U = 2.5;
    const m = mt(),
      f = o.plans.filter(p => !p.who && !p.done && !p.from && p.date > m),
      sn = f.map(p => [p.id, JSON.stringify(p.items)]),
      R = v => Math.max(U, Math.round(v / U) * U),
      ch = [];
    for (const xk of ks) {
      U = Dn(+xk);
      const x = +xk,
        k = b[x],
        nm = o.ex[x],
        ps = f.filter(p => p.items.some(i => i.x === x));
      if (!ps.length) {
        ch.push({ k, nm, n: 0 });
        continue;
      }
      if (k === "easy" || k === "hard") {
        let dv = 0;
        ps.forEach(p =>
          p.items.forEach(i => {
            i.x === x &&
              i.s.forEach(z => {
                if (z[2] || !(z[0] > 0)) return;
                const w0 = z[0],
                  w1 = k === "easy" ? Math.max(w0 + U, R(w0 * 1.05)) : Math.min(Math.max(U, w0 - U), R(w0 * 0.95));
                ((dv = dv || Math.abs(w1 - w0)), (z[0] = w1));
              });
          }),
        );
        ch.push({ k, nm, n: ps.length, dv });
        continue;
      }
      const kf = v => Object.keys(xs).find(k0 => Array.isArray(xs[k0]) && xs[k0].some(w => w.toLowerCase() === String(v).toLowerCase())),
        ar =
          k !== "pain"
            ? null
            : /колен|коліно|колін|knee/.test(tx[x])
              ? "knee"
              : /спин|поясн|поперек|lower back|back/.test(tx[x])
                ? "back"
                : /плеч|shoulder/.test(tx[x])
                  ? "shoulder"
                  : null,
        J = ar && (ar === "knee" ? JuK0 : Ju[ar]),
        k1 = kf(nm);
      let al = Lc(nm).filter(q => q.toLowerCase() !== String(nm).toLowerCase() && !Di(q) && !ce(q) && !(k1 && kf(q) === k1));
      if (J) {
        const RX = {
            knee: /присед|присід|выпад|випад|squat|lunge|жим ног|жим ніг|leg press|сплит|спліт|split|зашаг|step|гакк|hack|разгиб[а-я]* ног|розгин[а-яі]* ніг|leg ext|сисси|сіссі/,
            back: /станов|deadlift|румын|румун|наклон|нахил|bent|good morning|гуд|присед|присід|squat|гипер|гіпер|hyper|тяга штанг|barbell row/,
            shoulder: /жим|press|отжим|віджим|push|брус|dip|подтяг|підтяг|pull-?up|chin|махи|raise/,
          }[ar],
          g = q => {
            const k2 = kf(q);
            return !(k2 && k2 in J) && !RX.test(q.toLowerCase());
          };
        al = al.filter(g);
        k1 && J[k1] && al.unshift(il(J[k1]));
      } else {
        const W = v =>
            String(v)
              .toLowerCase()
              .split(/[^a-zа-яёіїєґ]+/)
              .filter(w => w.length > 3)
              .map(w => w.slice(0, 4)),
          Wk = v => {
            const k3 = kf(v);
            return W(k3 ? xs[k3].join(" ") : v);
          },
          w0 = Wk(nm),
          sc = q => Wk(q).filter(w => w0.includes(w)).length;
        al = al
          .map((q, i) => [q, sc(q), i])
          .sort((p1, p2) => p2[1] - p1[1] || p1[2] - p2[2])
          .map(p => p[0]);
      }
      let alt = null;
      for (const q of al)
        if (!ps.some(p => p.items.some(i => String(o.ex[i.x]).toLowerCase() === q.toLowerCase()))) {
          alt = q;
          break;
        }
      if (!alt) {
        if (k === "pain") {
          ps.forEach(p =>
            p.items.forEach(i => {
              i.x === x &&
                i.s.forEach(z => {
                  z[0] > 0 && (z[0] = R(z[0] * 0.85));
                });
            }),
          );
          ch.push({ k, nm, n: ps.length, dv: -1 });
        } else ch.push({ k, nm, n: ps.length, none: 1 });
        continue;
      }
      const ax = Yo(alt);
      ps.forEach(p =>
        p.items.forEach(i => {
          if (i.x !== x) return;
          ((i.x = ax),
            i.s.forEach(z => {
              z[0] = 0;
            }));
          const c0 =
            ["⚖️ подберите вес · замена «", "⚖️ підберіть вагу · заміна «", "⚖️ pick a weight · replaces “"][bn[Q] ?? 0] +
            nm +
            (Q === "en" ? "”" : "»");
          i.c = i.c ? c0 + " · " + i.c : c0;
        }),
      );
      ch.push({ k, nm, n: ps.length, alt });
    }
    jt();
    const r = { sn, ch };
    return ((o._acu = r), r);
  } catch (e) {
    return null;
  }
}
function AcH(r) {
  if (!r || !r.ch.length) return "";
  const L = bn[Q] ?? 0,
    u = Z(),
    q = v => "«" + y(v) + "»",
    T = {
      easy: ["было легко", "було легко", "felt easy"],
      hard: ["было тяжело", "було важко", "felt hard"],
      pain: ["болело", "боліло", "hurt"],
      dis: ["не понравилось", "не сподобалось", "you didn't like it"],
    };
  const li = r.ch
    .map(c => {
      let t = "<b>" + q(c.nm) + "</b> — " + T[c.k][L] + ": ";
      if (!c.n) t += ["в следующих тренировках его нет", "у наступних тренуваннях її немає", "it isn't in your next workouts"][L];
      else if (c.alt)
        t +=
          ["заменено на ", "замінено на ", "replaced with "][L] +
          "<b>" +
          q(c.alt) +
          "</b> · " +
          TrN(c.n) +
          " · " +
          ["вес подберите на тренировке", "вагу підберіть на тренуванні", "pick the weight in the workout"][L];
      else if (c.none)
        t += [
          "замену не нашли — замените вручную «🔄 Заменить»",
          "заміну не знайшли — замініть вручну «🔄 Замінити»",
          "no replacement found — swap it with “🔄 Swap”",
        ][L];
      else if (c.dv === -1) t += ["вес −15% в следующих ", "вага −15% у наступних ", "weight −15% in the next "][L] + TrN(c.n);
      else
        t +=
          (c.k === "easy" ? ["вес +", "вага +", "weight +"] : ["вес −", "вага −", "weight −"])[L] +
          at(Math.round(bt(c.dv) * 10) / 10) +
          " " +
          u +
          [" в следующих ", " у наступних ", " in the next "][L] +
          TrN(c.n);
      c.k === "pain" &&
        (t +=
          " · " +
          [
            "если боль повторяется — покажитесь врачу",
            "якщо біль повторюється — зверніться до лікаря",
            "if the pain comes back, see a doctor",
          ][L]);
      return "<li>" + t + "</li>";
    })
    .join("");
  return (
    '<div class="kbnote" id="acbox" style="margin:0 0 12px"><p>🤖 <b>' +
    [
      "Million поправил программу по вашим комментариям",
      "Million виправив програму за вашими коментарями",
      "Million adjusted your program from your comments",
    ][L] +
    '</b></p><ul style="margin:6px 0 8px;padding-left:18px;font-size:14px;line-height:1.4">' +
    li +
    '</ul><button class="btn" data-a="acundo">↩ ' +
    ["Вернуть как было", "Повернути як було", "Undo changes"][L] +
    "</button></div>"
  );
}
function LPs() {
  try {
    const c = o.plans.filter(p => p.from && !p.who);
    if (!c.length) return !1;
    const m = mt();
    if (c.some(p => !p.done && p.date >= m)) return !1;
    const l = Math.max(...c.map(p => p.rcv || z(p.date).getTime()));
    return l < Date.now() - 12096e5;
  } catch {
    return !1;
  }
}
function LPc() {
  try {
    const w0 = vn();
    if (!LPs() || w0.lap || (w0.lapx && Date.now() - w0.lapx < 12096e5) || o.act || o.demo) return "";
    const L = bn[Q] ?? 0,
      n = K.td || 14;
    return (
      '<div class="kbnote" style="margin:0 0 14px"><p>🤝 <b>' +
      ["Тренер давно не присылал программу", "Тренер давно не надсилав програму", "Your coach hasn't sent a program for a while"][L] +
      "</b><br>" +
      [
        "Million составит программу для вас и проведёт по первым трём тренировкам. ",
        "Million складе програму для вас і проведе першими трьома тренуваннями. ",
        "Million will build a program for you and guide you through your first three workouts. ",
      ][L] +
      n +
      " " +
      ["дней бесплатно.", "днів безкоштовно.", "days free."][L] +
      '</p><div class="btnrow" style="margin-top:8px"><button class="btn primary" data-a="lapgo">' +
      a("Составить программу") +
      '</button><button class="btn" data-a="lapx">' +
      ["Позже", "Пізніше", "Later"][L] +
      "</button></div></div>"
    );
  } catch {
    return "";
  }
}
