/* Direct link to a coach profile (owner 17.12): ?startapp=coach_<profile №>__<label> (e.g. coach_12__ig_profile, label = channel for the stats;
   the server takes the label from the signed initData, the app only opens the card). Bad / unknown / hidden number → nothing happens, home stays. */
const CoP = t => {
    const m = /^coach_([A-Za-z0-9]{1,20})(?:__([A-Za-z0-9_-]{1,40}))?$/.exec(String(t || ""));
    return m ? { id: m[1], s: m[2] || "" } : null;
  },
  CoF = t => {
    const L = (o.cd && o.cd.list) || [],
      me = o.cd && o.cd.me && o.cd.me.p;
    return (
      L.find(e => e.pid != null && String(e.pid) === t) ||
      (me && me.pid != null && String(me.pid) === t ? me : null) ||
      L.find(e => e.id === t) ||
      null
    );
  },
  CoLk = t => Ye("coach_" + t + "__ig_profile"),
  CoT = {
    b: ["Записаться", "Записатися", "Sign up"],
    pv: ["Так вашу анкету видят клиенты", "Так вашу анкету бачать клієнти", "This is how clients see your profile"],
    ph: [
      "Это предпросмотр — здесь клиент отправит вам заявку.",
      "Це попередній перегляд — клієнт тут надішле вам заявку.",
      "This is a preview — here a client sends you a request.",
    ],
    pb: ["Как видят клиенты", "Як бачать клієнти", "Client view"],
    ps: [
      "Это предпросмотр — здесь клиент поделится вашей анкетой.",
      "Це попередній перегляд — клієнт тут поділиться вашою анкетою.",
      "This is a preview — here a client shares your profile.",
    ],
    ok: [
      "Спасибо! Тренер напишет вам в ближайшее время",
      "Дякую! Тренер напише вам найближчим часом",
      "Thank you! The coach will message you soon",
    ],
    ag: ["Заявка уже отправлена сегодня.", "Заявку вже надіслано сьогодні.", "Your request was already sent today."],
    nu: [
      "У вас нет имени пользователя в Telegram, поэтому тренеру может быть сложно написать вам. Задайте его: Настройки → Имя пользователя.",
      "У вас немає імені користувача в Telegram, тому тренеру може бути складно написати вам. Задайте його: Налаштування → Ім’я користувача.",
      "You have no Telegram username, so it may be hard for the coach to message you. Set one: Settings → Username.",
    ],
    hn: [
      "Нажмите «Записаться» — тренер сам напишет вам в Telegram.",
      "Натисніть «Записатися» — тренер сам напише вам у Telegram.",
      "Tap “Sign up” — the coach will message you in Telegram.",
    ],
    hc: ["записались или открыли контакты", "записалися або відкрили контакти", "signed up or opened contacts"],
    wn: [
      "Клиент нажимает «Записаться» — бот присылает вам его имя и кнопку чата.",
      "Клієнт натискає «Записатися» — бот надсилає вам його ім’я та кнопку чату.",
      "A client taps “Sign up” — the bot sends you their name and a chat button.",
    ],
    wp: [
      "Вы видите, сколько людей открыли анкету и записались",
      "Ви бачите, скільки людей відкрили анкету й записалися",
      "You see how many people opened your profile and signed up",
    ],
    er: [
      "Не удалось отправить. Проверьте связь и попробуйте ещё раз.",
      "Не вдалося надіслати. Перевірте зв’язок і спробуйте ще раз.",
      "Couldn’t send. Check your connection and try again.",
    ],
    sn: ["Отправляем…", "Надсилаємо…", "Sending…"],
    num: ["Номер анкеты", "Номер анкети", "Profile number"],
    lk: [
      "Прямая ссылка на анкету — для Instagram и соцсетей: открывает вашу анкету сразу, без главного экрана.",
      "Пряме посилання на анкету — для Instagram і соцмереж: відкриває вашу анкету одразу, без головного екрана.",
      "Direct link to your profile — for Instagram and social media: it opens your profile right away, without the home screen.",
    ],
    cp: ["Скопировать ссылку", "Скопіювати посилання", "Copy link"],
  };
async function CoL(t) {
  const r = CoP(t);
  if (!r) return;
  o.cd = o.cd || {};
  /* QA 17.12: a new user comes here right after the consent sheet (j0 → W() keeps it in fe for 2 s): without this H() put it into the Back history and Telegram «Back» from the card showed the consent again */ fe =
    null;
  H('<p class="muted" style="text-align:center;margin:40px 0">' + a("Загружаем…") + "</p>", "cdp");
  await Il();
  const e = CoF(r.id);
  if (!e) {
    Jt === "cdp" && W();
    return;
  }
  ((o.cd._lk = e.id), G.cdopen(e.id));
}
const CoEye =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function CoSB(t, e) {
  if (e) return "";
  const P = o.cd.pv === t.id,
    s = P ? "" : (o.cd.sg || {})[t.id];
  if (s && s !== "…")
    return (
      '<div class="pct cosg" style="gap:6px;border-color:var(--good)"><b style="color:var(--good)">✓ ' +
      LT(CoT.ok) +
      "</b>" +
      (s === "ag" ? '<span class="muted" style="font-size:13px">' + LT(CoT.ag) + "</span>" : "") +
      (Wa().username || na() ? "" : '<span class="muted" style="font-size:13px;line-height:1.45">' + LT(CoT.nu) + "</span>") +
      "</div>"
    );
  return (
    '<button class="btn primary wide" data-a="' +
    (P ? "cdpvsign" : "cdsign") +
    '" data-x="' +
    y(t.id) +
    '"' +
    (s ? " disabled" : "") +
    ">" +
    LT(s ? CoT.sn : CoT.b) +
    '</button><p class="muted cosgh" style="margin:-2px 4px 4px;font-size:13px;line-height:1.4;text-align:center;text-wrap:balance">' +
    LT(CoT.hn) +
    "</p>"
  );
}
function CoLnk(p) {
  const l = CoLk(p);
  return (
    '<div class="pct colk" style="gap:6px;margin-bottom:14px"><span class="muted" style="font-size:13px">' +
    LT(CoT.num) +
    '</span><b style="font-size:20px">№' +
    y(String(p)) +
    '</b><span class="muted" style="font-size:13px;line-height:1.45">' +
    LT(CoT.lk) +
    '</span><code style="font-size:13px;word-break:break-all;user-select:all">' +
    y(l) +
    '</code><button class="btn wide" style="margin-top:4px" data-a="cdcplnk" data-x="' +
    y(String(p)) +
    '">' +
    LT(CoT.cp) +
    "</button></div>"
  );
}
async function fu() {
  if (!ht) return;
  {
    let g = "";
    try {
      g = new URLSearchParams(location.search).get("go") || "";
    } catch {}
    if (/^[A-Za-z0-9_-]{1,40}(\.s)?$/.test(g) && !o._goDone) {
      o._goDone = 1;
      const sh = g.endsWith(".s"),
        id = sh ? g.slice(0, -2) : g,
        p = (o.plans || []).find(x => x.id === id && !x.who);
      if (p && !p.done && p.st !== "done") {
        if (o.act && !EmA()) {
          ((o.tab = "train"), A());
          return;
        }
        sh && RmOk() ? G.pshort(id) : G.pview(id);
        return;
      }
    }
  }
  {
    let s = "";
    try {
      s = new URLSearchParams(location.search).get("cl") || "";
    } catch {}
    if (/^[A-Za-z0-9]{8,24}$/.test(s)) {
      const i = (o.cl || []).find(l => l.sh === s);
      if (i) {
        ((o.home = "coach"), A(), G.clhist(i.n));
        return;
      }
    }
  }
  {
    let s = "";
    try {
      s = new URLSearchParams(location.search).get("buy") || "";
    } catch {}
    if ((s === "coach" || s === "lite") && Ot && !K.owner && !(K[s] * 1e3 > Date.now())) {
      H(to(), "tiers");
      return;
    }
  }
  const t = B.initDataUnsafe && B.initDataUnsafe.start_param;
  /* before the one-letter codes: "b…" is a measurement request */
  if (/^book_/.test(t || "")) return ZapCl(t);
  if (!t || /^(?:ig|collab|olx|seo|tt|tg)(?:[_-]|$)/.test(t) || !/^[zjrmgsqcbkyxuhavnpwef]/.test(t)) return;
  if (/^coach/.test(t)) return CoL(t);
  if (t[0] === "f") return CsF0(t);
  if (t[0] === "n") return NK(t);
  if (t[0] === "p") return PK(t);
  if (t[0] === "c") return b0(t);
  const e = Js(t);
  if (t[0] === "h") {
    const s = (o.cl || []).find(i => i.sh === t.slice(1));
    if (s) {
      ((o.home = "coach"), A(), G.clhist(s.n));
      return;
    }
    return Sh(t, e);
  }
  if (((o._again = o.seen.includes(e)), o._again && t[0] === "g")) return;
  if (
    (o._again &&
      !/^[vakugsxzjm]/.test(t) &&
      setTimeout(() => tt(a("Вы уже открывали эту ссылку. Повторное сохранение не создаст копию.")), 900),
    t[0] === "v")
  )
    return $u(t, e);
  if (t[0] === "a") return xh(t, e);
  if (t[0] === "b") return S0(t, e);
  if (t[0] === "k") return A0(t, e);
  if (t[0] === "w") return WRQ0(t, e);
  if (t[0] === "e") return E1(t, e);
  if (t[0] === "m") return Gu(t, e);
  if (t[0] === "y") return Uu(t, e);
  if (t[0] === "x") return hu(t, e);
  if (t[0] === "u") return R0(t, e);
  if (t[0] === "g") return zu(t, e);
  if (t[0] === "s" || t[0] === "q") {
    let s = null;
    o._own = 0;
    try {
      const l = await _t("/api/mplan/get", { id: t.slice(1) });
      ((s = l && l.plan && (t[0] === "s" ? l.plan.w : l.plan.r)), (o._sat = (l && l.at) || 0), (o._own = !!(l && l.own)));
    } catch {}
    if (typeof s != "string") {
      H(
        "<h3>" +
          a(t[0] === "s" ? "Не удалось открыть план" : "Не удалось открыть отчёт") +
          '</h3><p class="muted">' +
          a("Ссылка устарела или сервер недоступен. Попросите отправить её ещё раз.") +
          '</p><button class="btn wide" data-a="close">' +
          a("Понятно") +
          "</button>",
        "err",
      );
      return;
    }
    if (t[0] === "q") {
      const l = await Yi(s);
      if (!l) return;
      if (((o._recvR = { o: l, h: e }), de("coach"))) return G.racR();
      H(Ba(l, "new"), "recvR");
      return;
    }
    const i = await Xs(s);
    if (!i) return;
    o._recv = { o: i, h: e, sid: t.slice(1), at: o._sat || 0 };
    if (o._own || RcOwn(t)) return H(Xi(i, !0), "prev");
    return RcGo("s");
  }
  if (t[0] === "r") {
    const s = await Yi(t);
    if (!s) {
      H(
        a(
          '<h3>Не удалось открыть отчёт</h3><p class="muted">Ссылка повреждена. Попросите клиента отправить отчёт ещё раз.</p><button class="btn wide" data-a="close">Закрыть</button>',
        ),
        "err",
      );
      return;
    }
    if (((o._recvR = { o: s, h: e }), de("coach"))) return G.racR();
    H(Ba(s, "new"), "recvR");
    return;
  }
  const n = await Xs(t);
  if (!n) {
    H(
      a(
        '<h3>Не удалось открыть план</h3><p class="muted">Ссылка повреждена. Попросите тренера отправить её ещё раз.</p><button class="btn wide" data-a="close">Закрыть</button>',
      ),
      "err",
    );
    return;
  }
  ((o._recv = { o: n, h: e }), RcGo("s"));
}
