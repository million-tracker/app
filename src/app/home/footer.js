(() => {
  let D = null;
  const cur = () => (o.home === "coach" ? "coach" : "me");
  document.addEventListener(
    "pointerdown",
    e => {
      const s = e.target.closest && e.target.closest(".hsw");
      if (!s) return;
      D = { k: s.querySelector(".hswk"), r: s.getBoundingClientRect(), x0: e.clientX, on: s.dataset.on, mv: 0, x: 0, W: 1 };
    },
    { passive: !0 },
  );
  document.addEventListener(
    "pointermove",
    e => {
      if (!D) return;
      const dx = e.clientX - D.x0;
      if (!D.mv && Math.abs(dx) < 6) return;
      D.mv = 1;
      const W = D.r.width / 2 - 4,
        x = Math.max(0, Math.min(W, (D.on === "coach" ? W : 0) + dx));
      ((D.k.style.transition = "none"), (D.k.style.transform = "translateX(" + x + "px)"), (D.x = x), (D.W = W));
    },
    { passive: !0 },
  );
  const up = () => {
    if (!D) return;
    const d = D;
    if (((D = null), !d.mv)) return;
    const to = d.x > d.W / 2 ? "coach" : "me";
    if (to !== cur()) {
      window.__hswD = 1;
      d.k.style.transform = "translateX(" + (to === "coach" ? d.W : 0) + "px)";
      G.homeseg(to);
      window.__hswD = 0;
    } else ((d.k.style.transition = ""), (d.k.style.transform = ""));
  };
  (document.addEventListener("pointerup", up), document.addEventListener("pointercancel", up));
})();
const Ei = [
  ["gold", "Золото", "linear-gradient(135deg,#F4DE97,#D9B44A 45%,#A9801F)"],
  ["matrix", "Матрица", "linear-gradient(135deg,#96FFAA,#00E641 45%,#00962A)"],
  ["silver", "Серебро", "linear-gradient(135deg,#E6E6E6,#BBBBBB 45%,#868686)"],
  ["sapphire", "Сапфир", "linear-gradient(135deg,#CEE0F9,#95B9E6 45%,#448BD8)"],
  ["emerald", "Изумруд", "linear-gradient(135deg,#A9EFCD,#5ED196 45%,#2A9F5F)"],
  ["amethyst", "Аметист", "linear-gradient(135deg,#E9D7F8,#C9A9E6 45%,#A36FD9)"],
  ["ruby", "Рубин", "linear-gradient(135deg,#F9D6DB,#E8A5B1 45%,#DC6780)"],
  ["turquoise", "Бирюза", "linear-gradient(135deg,#9EEFF0,#4CD0CF 45%,#249B96)"],
  ["orange", "Оранжевый", "#FF7A1A"],
  ["ivory", "Айвори", "linear-gradient(135deg,#FFFFFF,#F6F0E1 50%,#D9B44A)"],
];
function yp() {
  const t = document.documentElement.getAttribute("data-brand") || "gold",
    e = Ei.find(n => n[0] === t) || Ei[0];
  return (
    '<button class="bwrow" data-a="brand"><span class="bi">' +
    Rt.paint +
    "</span><span>" +
    a("Стиль") +
    ": <b>" +
    a(e[1]) +
    '</b></span><span class="go">' +
    a("Изменить") +
    "</span></button>"
  );
}
const Hi = "25.12 · 03:40";
function wp() {
  return (
    '<button class="bwrow" data-a="fbopen"><span class="bi">' +
    Rt.chat +
    "</span><span><b>" +
    a("Ваши отзывы и предложения") +
    '</b><br><small class="muted">' +
    a("Напишите разработчику — сообщение придёт ему в Telegram") +
    '</small></span><span class="go">' +
    a("Написать") +
    "</span></button>"
  );
}
function vp() {
  return (
    '<button class="bwrow" data-a="appshare"><span class="bi">' +
    Rt.share +
    "</span><span><b>" +
    a("Поделиться Million") +
    '</b><br><small class="muted">' +
    a("Отправьте ссылку на приложение друзьям") +
    '</small></span><span class="go">' +
    a("Отправить") +
    "</span></button>"
  );
}
function kr() {
  return '<div style="height:18px"></div>' + vp() + vu() + vh() + RmS0() + bu() + Cd() + yp() + wp() + DxRow() + DvRow();
}
function DxRow() {
  return (
    '<button class="bwrow" data-a="dexp"><span class="bi"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/></svg></span><span><b>' +
    a("Выгрузить мои данные") +
    '</b><br><small class="muted">' +
    a("Бот пришлёт файл со всеми вашими данными: тренировки, планы, клиенты, отчёты, питание, замеры, анализы.") +
    '</small></span><span class="go">' +
    a("Выгрузить") +
    "</span></button>"
  );
}
/* version, copyright and privacy policy: at the bottom of every page (moved out of Settings, owner 28.11) */ function APF() {
  return (
    '<footer class="apf"><p>Million · ' +
    a("версия") +
    " " +
    Hi +
    "</p><p>© " +
    new Date().getFullYear() +
    " Million Fitness Assistant. " +
    a("Все права защищены.") +
    '</p><button class="link" data-a="privacy">' +
    a("Политика конфиденциальности") +
    "</button></footer>"
  );
}
const un = (() => {
    try {
      return JSON.parse(localStorage.getItem("tb_clo") || "{}") || {};
    } catch {
      return {};
    }
  })(),
  Ti = () => {
    try {
      localStorage.setItem("tb_clo", JSON.stringify(un));
    } catch {}
  },
  da = t => {
    const e = z(t);
    return q(dt(e, -((e.getDay() + 6) % 7)));
  };
function xp() {
  try {
    if (!localStorage.getItem("tb_free1")) {
      const r = We()[0];
      r && localStorage.setItem("tb_free1", r);
    }
  } catch {}
  setTimeout(eu, 300);
  const t = We(),
    e = String(o.clq || "")
      .trim()
      .toLowerCase(),
    n = e ? t.filter(r => r.toLowerCase().includes(e)) : t,
    s = mt();
  let i = de("coach")
    ? ""
    : '<div class="cnote"><span style="flex:1">' +
      (Do()
        ? a("Один клиент — бесплатно навсегда") +
          ": <b>" +
          y(Do()) +
          "</b>. " +
          a("Остальные клиенты и анкета в каталоге — в тарифе «Коуч».")
        : a("Один клиент — бесплатно навсегда. Остальные клиенты и анкета в каталоге — в тарифе «Коуч».")) +
      '</span><button class="btn primary" data-a="tiers">' +
      a("Тарифы") +
      "</button></div>";
  const l =
    (() => {
      try {
        return localStorage.getItem("tb_clhid") === "1";
      } catch {
        return !1;
      }
    })() && t.length > 0;
  return (
    t.length &&
      !o.demo &&
      (!o.plans.some(r => r.who) || CsWB()) &&
      (i +=
        '<div class="kbnote" style="margin:0 0 12px"><p>🔎 ' +
        a("Пропали запланированные тренировки клиентов? Million поищет их в сохранённых данных.") +
        '</p><button class="btn wide" data-a="plrec">' +
        a("Найти потерянные планы") +
        "</button></div>"),
    (i +=
      '<div class="clhd"><h2>👥 ' +
      a("Мои клиенты") +
      (t.length ? " · " + t.length : "") +
      '</h2><span class="clhdb">' +
      (t.length ? '<button class="link" data-a="clhid">' + (l ? a("Показать") + " ▾" : a("Скрыть") + " ▴") + "</button>" : "") +
      '<button class="clnew" data-a="cladd">＋ ' +
      a("Клиент") +
      "</button></span></div>" +
      (!o.demo && (t.length || CsWB()) && !(t.length && (!o.plans.some(r => r.who) || CsWB()))
        ? '<button class="link" data-a="plrec" style="display:block;margin:-6px 0 10px;font-size:14px">🔎 ' +
          a("Найти потерянные планы") +
          "</button>"
        : "")) /* 21.12 owner: always next to «Мої клієнти», also when a client card is gone */,
    (i += Ch(t)),
    l
      ? (i +=
          '<button class="clfold" data-a="clhid"><span class="clavs">' +
          t
            .slice(0, 5)
            .map(r => "<i>" + y(us(r)) + hs(Ve(r)) + "</i>")
            .join("") +
          "</span><span>" +
          t.length +
          " " +
          PLw(t.length, "cl") +
          (() => {
            const r = t.filter(c => !Oo(c).next).length;
            return r ? ' · <b style="color:#F2B233">' + r + " " + a("без планов") + "</b>" : "";
          })() +
          '</span><span class="go">▾</span></button>')
      : (t.length > 5 &&
          (i +=
            '<input class="field" id="clqh" placeholder="🔍 ' +
            a("Поиск по имени") +
            '" value="' +
            y(o.clq || "") +
            '" style="margin:0 0 10px;font:500 16px var(--body)">'),
        t.length
          ? (i +=
              '<div class="cllist">' +
              CSo(n)
                .map(r => {
                  const c = Oo(r);
                  return (
                    '<button class="clrow" data-a="clcardh" data-x="' +
                    y(r) +
                    '"><span class="clav">' +
                    y(us(r)) +
                    hs(Ve(r)) +
                    (c.fresh ? '<i class="cldot"></i>' : "") +
                    (CAt.has(r) ? '<i class="clatt" aria-label="' + a("требуют внимания") + '"></i>' : "") +
                    '</span><span class="clt"><span class="clnm"><b>' +
                    y(r) +
                    "</b>" +
                    (() => {
                      const p = Po(r);
                      return (
                        '<span class="clbadges"><i class="clbd clmode" title="' +
                        (Vr(r) === "on" ? a("онлайн") : a("офлайн")) +
                        '" aria-label="' +
                        (Vr(r) === "on" ? a("онлайн") : a("офлайн")) +
                        '">' +
                        (Vr(r) === "on" ? "📲" : "🏋️") +
                        "</i>" +
                        (p.none ? "" : '<i class="clbd ' + p.cls + '">💳 ' + y(p.t) + "</i>") +
                        "</span>"
                      );
                    })() +
                    "</span><small>" +
                    (c.next
                      ? "📅 " + E(c.next.date) + " · " + y(String(c.next.name || "").replace(/^[^·]+· /, ""))
                      : '<span class="clwarn">' + a("Нет плана") + "</span>") +
                    "</small>" +
                    (c.last
                      ? '<small class="clrep">📋 ' + a("последний отчёт: ") + R(z(c.last)) + "</small>"
                      : c.note
                        ? '<small class="clrep">' + y(c.note) + "</small>"
                        : "") +
                    '</span><span class="go">›</span></button>'
                  );
                })
                .join("") +
              (n.length ? "" : '<p class="gnote">' + a("Никого не нашли.") + "</p>") +
              "</div>")
          : (i +=
              '<div class="clempty"><b>' +
              a("Добавьте первого клиента") +
              "</b><span>" +
              a("Дальше всё в одном месте: тренировки, программа, КБЖУ и меню, прогресс, замеры и отчёты.") +
              '</span><button class="btn primary wide" data-a="cladd">＋ ' +
              a("Добавить клиента") +
              "</button></div>")),
    (i +=
      '<div class="qmenu qgrid cqgrid">' +
      [
        ["biocoach", Rt.cam, a("Разбор техники клиента"), a("Видео → точки на суставах → векторы и подсказки")],
        ["cdedit", Rt.card, a("Моя анкета в каталоге"), a("Клиенты найдут вас сами")],
      ]
        .map(
          ([x, ic, b, sm]) =>
            '<button class="qbtn" data-a="' +
            x +
            '"><i class="qbg" aria-hidden="true">' +
            ic +
            '</i><span class="qi">' +
            ic +
            "</span><span><b>" +
            b +
            "</b><small>" +
            sm +
            "</small></span></button>",
        )
        .join("") +
      "</div>"),
    i
  );
}
function kp() {
  if (o.act) return Ep();
  const t = Ra(Date.now()),
    e = o.hist.filter(u => u.s >= t);
  let n = 0,
    s = 0;
  e.forEach(u => {
    const h = ye(u.sets, u.bw);
    ((n += h.n), (s += h.t));
  });
  const i = new Date(),
    l = (x => (x && !PFx(x) ? x : null))(en(mt())),
    r = l ? null : o.plans.find(u => u.date > mt() && !u.who && !u.done);
  if ((o.home === "coach" && LK() && !RC() && (o.home = "me"), o.home === "coach"))
    return RC()
      ? cs() + cg() + ZapH() + xp()
      : cs() +
          '<section class="hero" style="margin-top:4px"><div class="eyebrow">🔒 ' +
          a("Для тренера") +
          "</div><h1>" +
          a("Раздел для тренера") +
          '</h1><p class="muted" style="margin:0">' +
          (K.trial
            ? a("Раздел для тренера в пробный период открыт только тренерам. Вы тренер?")
            : a("Клиенты, планы для клиентов и отчёты — в тарифе «Коуч».")) +
          "</p>" +
          (K.trial ? '<button class="btn primary wide" data-a="onbcoach">' + a("Я тренер") + "</button>" : "") +
          '<button class="btn wide" style="margin-top:8px" data-a="tiers">' +
          a("Тарифы") +
          "</button></section>";
  let c =
    cs() +
    LPc() +
    ZapM() +
    ODO() +
    N0(l, r) +
    B0() +
    I0() +
    (l || r
      ? '<button class="hfree" data-a="start"><span><b>' +
        a("Начать тренировку сейчас") +
        "</b><small>" +
        a("Без плана — вес и повторы кнопками, тоннаж считается сам") +
        '</small></span><span class="go">›</span></button>'
      : '<section class="hero" style="margin-top:14px"><div class="eyebrow">' +
        So[i.getDay()] +
        ", " +
        R(i) +
        "</div>" +
        a("<h1>Запишем тренировку</h1>") +
        a('<p class="muted" style="margin:0">Вес и повторы кнопками, тоннаж и рабочие подходы считаются сами.</p>') +
        '<button class="btn primary wide" data-a="start">' +
        a("Начать тренировку сейчас") +
        "</button></section>");
  const P = o.plans.filter(u => u.date > mt() && !u.who && !(r && u.id === r.id)),
    p = P.slice(0, 3);
  if (p.length) {
    c +=
      '<div class="h2row"><h2>' +
      a("Запланировано") +
      " · " +
      P.length +
      '</h2></div><div class="hup">' +
      p.map(HUr).join("") +
      (P.length > 3
        ? '<button class="hupmore" data-a="calopen">' + a("Ещё {n} — в календаре").replace("{n}", P.length - 3) + " →</button>"
        : "") +
      "</div>";
  }
  const d = (u, h, m, f) =>
    '<div class="h2row"><h2>' +
    u +
    (h ? " · " + h : "") +
    '</h2><button class="link" data-a="' +
    m +
    '">' +
    a(f ? "Показать" : "Скрыть") +
    "</button></div>";
  return c + '<div style="height:8px"></div>';
}
function ds(t) {
  return (
    Array.isArray(t.sj) ||
      ((t.sj = []),
      t.plan &&
        t.plan.forEach((e, n) => {
          n > 0 && e.ss && t.sj.push(e.x);
        })),
    t.sj
  );
}
function $n(t, e) {
  const n = t.order,
    s = ds(t),
    i = d => d > 0 && d < n.length && s.includes(n[d]),
    l = n.indexOf(e);
  if (l < 0 || (!i(l) && !i(l + 1))) return null;
  let r = l;
  for (; i(r);) r--;
  let c = l;
  for (; i(c + 1);) c++;
  let p = 0;
  for (let d = 0; d < r; d++) i(d + 1) && !i(d) && p++;
  return { letter: String.fromCharCode(65 + p), pos: l - r + 1, size: c - r + 1, members: n.slice(r, c + 1) };
}
function Mr(t, e) {
  const n = t.order,
    s = n.indexOf(e);
  if (s < 1) return "";
  const i = ds(t).includes(e);
  return (
    '<button class="ssb" style="margin:0 0 10px" data-a="ass" data-x="' +
    e +
    '" aria-pressed="' +
    i +
    '"><i class="chn">⛓</i> ' +
    (i
      ? a("В суперсете с «") + y(o.ex[n[s - 1]] || "?") + "» · " + a("разъединить")
      : a("Суперсет с предыдущим") + ": «" + y(o.ex[n[s - 1]] || "?") + "»") +
    "</button>"
  );
}
