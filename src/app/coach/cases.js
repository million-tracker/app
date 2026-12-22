function ShPv(sh) {
  return (
    '<div class="shp">💪 <b>' +
    a("Возвращение засчитано!") +
    "</b> " +
    (sh.x
      ? a("Да ещё и с бонусом: +") + sh.x + " " + a("упр. сверх короткой версии.")
      : a("Короткая версия тоже считается. В следующий раз вернёмся к полному плану.")) +
    "</div>"
  );
}
/* coach cases «Результати клієнтів» (owner 05.12) */
const CSDS = (t, c1, c2) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
      c1 +
      '"/><stop offset="1" stop-color="' +
      c2 +
      '"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><circle cx="150" cy="105" r="42" fill="#0006"/><path d="M80 400 C80 230 100 170 150 170 C200 170 220 230 220 400Z" fill="#0006"/><text x="150" y="380" text-anchor="middle" font-family="Arial" font-size="26" fill="#fff9">' +
      t +
      "</text></svg>",
  );
const CSDEMO = {
  d1: [
    {
      id: "demo1",
      st: "ok",
      at: 0,
      t: "Почали з 3 тренувань на тиждень і меню на 1 700 ккал. Без голодування, з поступовим зростанням ваг у базових вправах.",
      nm: "Олена, 32",
      qa: 1,
      d: { mo: 4, bw: [78.4, 70.1], wa: [84, 75], v: 1 },
      th: { b: CSDS("ДО", "#6b5a3a", "#2a241a"), a: CSDS("ПІСЛЯ", "#c9a24a", "#4a3a18") },
    },
    {
      id: "demo2",
      st: "ok",
      at: 0,
      t: "Мета — сила без зайвої ваги. Програма 4 дні на тиждень, контроль техніки за відео.",
      nm: "Ігор, 41",
      d: { mo: 6, bw: [92, 85.5], wa: [98, 91], v: 1 },
      th: { b: CSDS("ДО", "#3e4a5a", "#1a2028"), a: CSDS("ПІСЛЯ", "#7a8ea8", "#2a3442") },
    },
  ],
};
CSDEMO.d1.forEach(c => (c.ph = c.th));
function CsMo(n) {
  return n + " " + a("мес.");
}
const CsSh =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>';
function CsDt(t) {
  if (!t) return "";
  const d = new Date(t < 1e12 ? t * 1e3 : t),
    p = n => String(n).padStart(2, "0");
  return p(d.getDate()) + "." + p(d.getMonth() + 1) + "." + d.getFullYear();
}
const CsEye =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function CsVwT(n) {
  return (
    at(n) +
    " " +
    (Q === "en"
      ? n === 1
        ? "view"
        : "views"
      : a(
          n % 10 === 1 && n % 100 !== 11
            ? "просмотр"
            : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)
              ? "просмотра"
              : "просмотров",
        ))
  );
}
function CsHit(id, me) {
  if (na() || me || !ht) return;
  const key = "tb_csv_" + id;
  try {
    if (localStorage.getItem(key)) return;
  } catch {}
  _t("/api/case/hit", { id })
    .then(r => {
      try {
        localStorage.setItem(key, "1");
      } catch {}
      const e = w("#csvwn");
      r && r.vw && e && e.dataset.id === id && (e.lastChild.textContent = CsVwT(r.vw));
    })
    .catch(() => {});
}
const CsIc =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>';
function CsNw(n) {
  return Q === "en"
    ? n === 1
      ? "case"
      : "cases"
    : a(n % 10 === 1 && n % 100 !== 11 ? "кейс" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "кейса" : "кейсов");
}
function CsRows(d) {
  const r = [],
    kg = " " + Z();
  d = d || {};
  if (d.mo) r.push(["per", a("Срок"), CsMo(d.mo)]);
  if (d.bw) {
    const x = Math.round((d.bw[1] - d.bw[0]) * 10) / 10;
    r.push(["bw", a("Вес тела"), On(d.bw[0]) + " → " + On(d.bw[1]) + kg + " (" + (x > 0 ? "+" : "") + On(x) + ")"]);
  }
  if (d.wa) {
    const x = Math.round((d.wa[1] - d.wa[0]) * 10) / 10;
    r.push(["wa", a("Талия"), On(d.wa[0]) + " → " + On(d.wa[1]) + " " + a("см") + " (" + (x > 0 ? "+" : "") + On(x) + ")"]);
  }
  return r;
}
function CsChips(d) {
  const c = [];
  d = d || {};
  if (d.bw) {
    const x = Math.round((d.bw[1] - d.bw[0]) * 10) / 10;
    x && c.push((x > 0 ? "+" : "") + On(x) + " " + Z());
  }
  if (d.wa) {
    const x = Math.round((d.wa[1] - d.wa[0]) * 10) / 10;
    x && c.push((x > 0 ? "+" : "") + On(x) + " " + a("см талия"));
  }
  if (d.mo) c.push(CsMo(d.mo));
  return c.slice(0, 3);
}
function CsT(f) {
  f = f || {};
  return "translate(" + (+f.x || 0) * 100 + "%," + (+f.y || 0) * 100 + "%) scale(" + (+f.s || 1) + ")";
}
function CsI(src, f) {
  return (
    '<img class="csbg" src="' +
    src +
    '" alt=""><img class="csim" src="' +
    src +
    '" alt="" draggable="false" style="transform:' +
    CsT(f) +
    '">'
  );
}
function CsPh(p, big, fr, pend) {
  const b = p && p.b,
    f = p && p.a;
  fr = fr || {};
  if (!b && !f) return "";
  return (
    '<div class="csph2' +
    (big ? " big" : "") +
    (pend ? " pend" : "") +
    '">' +
    (pend ? '<span class="cspend">🕓 ' + a("На проверке") + "<small>" + a("Этот кейс видите только вы") + "</small></span>" : "") +
    (b ? "<figure>" + CsI(b, fr.b) + "<figcaption>" + a("До") + "</figcaption></figure>" : "") +
    (f ? "<figure>" + CsI(f, fr.a) + "<figcaption>" + a("После") + "</figcaption></figure>" : "") +
    "</div>"
  );
}
const CsQ =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14.5h4.5"/></svg>';
function CsCard(c) {
  return (
    '<button class="cscard" data-a="csview" data-x="' +
    y(c.id) +
    '">' +
    CsPh(c.th, 0, c.fr) +
    '<span class="csb"><b>' +
    y(c.nm || a("Клиент")) +
    "</b>" +
    (c.st === "ok" ? '<span class="csok">' + CsSh + a("Подтверждено клиентом") + "</span>" : "") +
    (c.vw ? '<span class="csvw">' + CsEye + "<span>" + CsVwT(c.vw) + "</span></span>" : "") +
    (c.st === "ok" && c.qa ? '<span class="csqi">' + CsQ + a("Можно спросить клиента") + "</span>" : "") +
    '<span class="cschips">' +
    CsChips(c.d)
      .map(x => "<i>" + x + "</i>")
      .join("") +
    "</span></span></button>"
  );
}
function CsBox(t) {
  const n = +t.cs || 0,
    mine = o.cd.pv !== t.id && o.cd.me && o.cd.me.p && o.cd.me.p.id === t.id;
  if (!n && !(na() && CSDEMO[t.id]))
    return mine
      ? '<div class="pct" style="margin-top:14px"><b>' +
          a("Результаты клиентов") +
          '</b><span class="muted" style="font-size:14px">' +
          a("Пока нет опубликованных кейсов. Добавьте их в своей анкете — клиенты увидят, каких результатов вы добились.") +
          "</span></div>"
      : "";
  const L = na() ? CSDEMO[t.id] : (o.cd.cs || {})[t.id];
  return (
    '<div class="csbox" id="csbox"><div class="csh"><b><span class="cdcsi sm">' +
    CsIc +
    "</span>" +
    a("Результаты клиентов") +
    "</b><span>" +
    at(na() ? L.length : n) +
    "</span></div>" +
    '<div class="cstrust">' +
    CsSh +
    "<span><b>" +
    a("Подтверждено клиентами") +
    "</b>" +
    a(
      "Все кейсы принадлежат реальным людям. Результаты «до / после» появляются в анкете только после личного подтверждения клиента со своего Telegram-аккаунта — опубликовать кейс без его согласия невозможно.",
    ) +
    "</span></div>" +
    (L
      ? '<div class="csrow">' + L.map(CsCard).join("") + "</div>"
      : '<p class="muted" style="margin:6px 2px">' + a("Загружаем…") + "</p>") +
    "</div>"
  );
}
async function CsLoad(id) {
  if (na()) return;
  o.cd.cs = o.cd.cs || {};
  if (o.cd.cs[id]) return;
  try {
    const r = await _t("/api/case/list", { u: id });
    o.cd.cs[id] = r.list || [];
  } catch {
    o.cd.cs[id] = [];
  }
  const t = ka(id),
    b = w("#csbox");
  (Jt === "cdp" || Jt === "cdpv") && t && b && (b.outerHTML = CsBox(t));
}
function CsView(c, cn, me) {
  const d = c.d || {},
    R = CsRows(d);
  let h =
    CsPh(c.ph || c.th, 1, c.fr, me === "coach" && c.st === "p") +
    (c.st === "ok" && (c.vw || me === "coach")
      ? '<div class="csvw big" id="csvwn" data-id="' + y(c.id) + '">' + CsEye + "<span>" + CsVwT(c.vw || 0) + "</span></div>"
      : "") +
    '<h3 style="margin:14px 0 2px">' +
    y(c.nm || a("Клиент")) +
    "</h3>" +
    (cn ? '<div class="muted" style="font-size:14px">' + a("Тренер: {n}").replace("{n}", y(cn)) + "</div>" : "");
  c.st === "ok" &&
    (h +=
      '<div class="cstrust">' +
      CsSh +
      "<span><b>" +
      a("Подтверждено клиентом") +
      (c.ok ? " · " + CsDt(c.ok) : "") +
      "</b>" +
      a("Клиент лично подтвердил в своём Telegram, что на фото он, и согласился на публикацию.") +
      "<small>" +
      a("Фото, цифры и текст добавил тренер. Million проверяет согласие клиента, но не сами фото.") +
      "</small></span></div>");
  c.st === "ok" &&
    c.qa &&
    me !== "coach" &&
    me !== "client" &&
    (h +=
      '<button class="btn primary wide csqb" data-a="csask" data-x="' +
      y(c.id) +
      '">' +
      CsQ +
      a("Спросить клиента о тренере") +
      '</button><p class="note" style="margin:6px 2px 0;line-height:1.45">' +
      a("Живой отзыв: бот Million передаст ваш вопрос клиенту. Его контакт скрыт — ответит вам сам, если захочет.") +
      "</p>");
  R.length &&
    (h +=
      '<div class="csdata"><div class="csdh">' +
      (d.v ? "📊 " + a("Данные Million") : "📝 " + a("Со слов тренера")) +
      "</div>" +
      R.map(r => "<div><span>" + y(r[1]) + "</span><b>" + r[2] + "</b></div>").join("") +
      (d.v ? '<p class="note" style="margin:6px 0 0">' + a("Цифры из замеров клиента в Million.") + "</p>" : "") +
      "</div>");
  c.t && (h += '<p style="white-space:pre-wrap;line-height:1.5;margin:14px 2px 0">' + y(c.t) + "</p>");
  return h;
}
async function CsData(n) {
  const p = o.pwho;
  let W = [];
  try {
    o.pwho = n;
    W = To() || [];
  } catch {
  } finally {
    o.pwho = p;
  }
  W = W.filter(x => x && x.t && (x.sets || []).length).sort((x, z2) => x.t - z2.t);
  const d = { v: 1 };
  let M = [];
  try {
    await Gn();
    for (const k of Object.keys(rt || {})) I(k, n) && (M = M.concat(rt[k] || []));
  } catch {}
  try {
    const s = me(n);
    s && Array.isArray(s.m) && (M = M.concat(s.m));
  } catch {}
  M = M.filter(r => Array.isArray(r) && typeof r[0] == "string").sort((x, z2) => (x[0] < z2[0] ? -1 : 1));
  const ser = k => {
      const i = aa(k);
      return M.filter(r => +r[i] > 0).map(r => +r[i]);
    },
    bw = ser("bw"),
    wa = ser("waistn").length > 1 ? ser("waistn") : ser("waist");
  bw.length > 1 && (d.bw = [bw[0], bw[bw.length - 1]]);
  wa.length > 1 && (d.wa = [wa[0], wa[wa.length - 1]]);
  const tm = M.map(r => z(r[0]).getTime()),
    ts = tm.length > 1 ? tm : W.map(x => x.t).concat(tm);
  if (ts.length > 1) {
    const dd = (Math.max(...ts) - Math.min(...ts)) / 864e5;
    dd >= 14 && (d.mo = Math.max(1, Math.round(dd / 30.4)));
  }
  return d;
}
function CsEd() {
  const e = o.cse;
  const cls = We().filter(n => !_i(n));
  let h =
    '<button class="link" data-a="cdedit" style="margin:-4px 0 8px">← ' +
    a("Моя анкета в каталоге") +
    "</button><h3>" +
    a(e.edit ? "Изменить кейс" : "Новый кейс") +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:14px;line-height:1.45">' +
    a(
      e.edit
        ? e.st === "ok"
          ? "Подпись, текст и цифры изменятся в анкете сразу. Новые фото появятся только после подтверждения клиента — до этого в анкете остаются прежние."
          : "Кейс появится в анкете после того, как клиент подтвердит его по ссылке."
        : "Кейс появится в анкете только после того, как клиент лично подтвердит его в своём Telegram. Без подтверждения клиента опубликовать результат невозможно.",
    ) +
    "</p>" +
    (e.edit && e.np
      ? '<p class="cstrust" style="margin:-4px 0 12px">📸 <span>' +
        a("Новые фото уже ждут подтверждения клиента. Если загрузить другие, клиент подтвердит последние.") +
        "</span></p>"
      : "");
  if (!e.edit)
    h +=
      '<span class="flabel">' +
      a("Клиент") +
      '</span><div class="cschs">' +
      cls
        .map(n => '<button class="cschip' + (I(e.cl, n) ? " on" : "") + '" data-a="cscl" data-x="' + y(n) + '">' + y(n) + "</button>")
        .join("") +
      '<button class="cschip' +
      (e.cl === "" && e.pick ? " on" : "") +
      '" data-a="cscl" data-x="">' +
      a("Без данных Million") +
      "</button></div>";
  const R = CsRows(e.d).filter(r => r);
  if (e.pick) {
    h +=
      '<div class="csdata ed"><div class="csdh">' +
      (e.d.v ? "📊 " + a("Данные Million") : "📝 " + a("Цифры")) +
      "</div>" +
      (R.length
        ? R.map(
            r =>
              '<button data-a="csoff" data-x="' +
              r[0] +
              '" class="' +
              (e.off[r[0]] ? "off" : "") +
              '"><span>' +
              y(r[1]) +
              "</span><b>" +
              r[2] +
              "</b><i>" +
              (e.off[r[0]] ? "＋" : "✓") +
              "</i></button>",
          ).join("") +
          '<p class="note" style="margin:6px 0 0">' +
          a("Нажмите на строку, чтобы скрыть её в кейсе.") +
          "</p>"
        : '<p class="muted" style="margin:4px 0;font-size:14px">' +
          a(
            e.cl
              ? "У этого клиента пока нет замеров в Million — будут только фото и текст."
              : "Без данных Million в кейсе будут только фото и текст.",
          ) +
          "</p>") +
      "</div>";
  }
  h +=
    '<span class="flabel" style="margin-top:14px">' +
    a("Фото «до» и «после» (по желанию)") +
    '</span><div class="csphs">' +
    ["b", "a"]
      .map(
        k =>
          '<div><label class="cspht">' +
          (e.th[k] ? CsI(e.th[k], (e.fr || {})[k]) : "<span>＋</span>") +
          "<em>" +
          a(k === "b" ? "До" : "После") +
          '</em><input type="file" accept="image/*" class="csfi" data-k="' +
          k +
          '" hidden></label>' +
          (e.th[k] ? '<button class="link csfrl" data-a="csfr" data-x="' + k + '">✥ ' + a("Настроить кадр") + "</button>" : "") +
          "</div>",
      )
      .join("") +
    "</div>";
  h +=
    '<label><span class="flabel" style="margin-top:14px">' +
    a("Как подписать клиента (по желанию)") +
    '</span><input class="field" id="csnm" maxlength="40" value="' +
    y(e.nm) +
    '" placeholder="' +
    a("Например: Олена, 32") +
    '" style="font-size:16px"></label><label><span class="flabel" style="margin-top:12px">' +
    a("Что сделали вместе") +
    '</span><textarea class="field" id="cst" rows="4" maxlength="800" style="font-size:15px;line-height:1.4" placeholder="' +
    a("Цель, программа, питание, что помогло") +
    '">' +
    y(e.t) +
    "</textarea></label>";
  h +=
    '<div class="err" id="cserr">' +
    (e.err || "") +
    '</div><button class="btn primary wide" data-a="cssend">' +
    a(e.busy ? (e.edit ? "Сохраняем…" : "Отправляем…") : e.edit ? "Сохранить изменения" : "Отправить клиенту на согласие") +
    "</button>";
  return h;
}
function CsMine() {
  const t = o.cd,
    L = t.csm;
  let h =
    '<div class="csmine"><div class="csh"><b>' +
    a("Результаты клиентов") +
    "</b>" +
    (L ? "<span>" + at(L.filter(c => c.st === "ok").length) + "</span>" : "") +
    '</div><p class="muted" style="margin:2px 0 10px;font-size:13px;line-height:1.45">' +
    a("Чем больше кейсов, тем легче клиенту выбрать вас. Фото «до/после», цифры из Million и ваш рассказ.") +
    "</p>";
  if (!L) h += '<p class="muted" style="font-size:14px">' + a("Загружаем…") + "</p>";
  else
    h += L.map(c => {
      const st =
        c.st === "ok"
          ? ["ok", "✅ " + a("Опубликован")]
          : c.st === "p"
            ? ["p", "🕓 " + a("На проверке") + " · " + a("Ждёт согласия клиента")]
            : ["no", "✕ " + a("Клиент не дал согласия")];
      return (
        '<div class="csmr' +
        (c.st === "p" ? " csp" : "") +
        '">' +
        (c.th && (c.th.a || c.th.b) ? '<img src="' + (c.th.a || c.th.b) + '" alt="">' : '<span class="csmi">📈</span>') +
        '<span class="csmb"><b>' +
        y(c.nm || a("Клиент")) +
        '</b><span class="csst ' +
        st[0] +
        '">' +
        st[1] +
        "</span>" +
        (c.st === "ok" ? '<span class="csvw">' + CsEye + "<span>" + CsVwT(c.vw || 0) + "</span></span>" : "") +
        (c.npd ? '<span class="csst p">📸 ' + a("Новые фото ждут согласия клиента") + "</span>" : "") +
        '</span><span class="csma">' +
        (c.st === "p" || c.npd ? '<button class="link" data-a="csshare" data-x="' + y(c.id) + '">' + a("Ссылка") + "</button>" : "") +
        '<button class="link" data-a="csed" data-x="' +
        y(c.id) +
        '">' +
        a("Изменить") +
        '</button><button class="link" data-a="csview" data-x="' +
        y(c.id) +
        '">' +
        a("Открыть") +
        '</button><button class="link danger" data-a="csdel" data-x="' +
        y(c.id) +
        '">' +
        a(o.confirm === "csdel" + c.id ? "Точно?" : "Удалить") +
        "</button></span></div>"
      );
    }).join("");
  return h + '<button class="btn wide" style="margin-top:10px" data-a="csnew">＋ ' + a("Добавить кейс") + "</button></div>";
}
async function CsMineLoad() {
  if (na()) {
    o.cd.csm = CSDEMO.d1;
    return;
  }
  try {
    const r = await _t("/api/case/mine");
    o.cd.csm = r.list || [];
  } catch {
    o.cd.csm = [];
  }
  Jt === "cdedit" && H(Ln(), "cdedit");
}
async function CsImg(f, mx, q, cap) {
  const u = URL.createObjectURL(f),
    m = new Image();
  m.src = u;
  await m.decode();
  let W = m.naturalWidth,
    Hh = m.naturalHeight,
    src = m;
  const T = Math.min(1, mx / Math.max(W, Hh)),
    TW = Math.round(W * T);
  while (W / 2 >= TW) {
    const h = document.createElement("canvas");
    ((h.width = Math.round(W / 2)), (h.height = Math.round(Hh / 2)));
    const x = h.getContext("2d");
    ((x.imageSmoothingEnabled = !0), (x.imageSmoothingQuality = "high"), x.drawImage(src, 0, 0, h.width, h.height));
    ((src = h), (W = h.width), (Hh = h.height));
  }
  const v = document.createElement("canvas");
  ((v.width = Math.round(m.naturalWidth * T)), (v.height = Math.round(m.naturalHeight * T)));
  const x = v.getContext("2d");
  ((x.imageSmoothingEnabled = !0), (x.imageSmoothingQuality = "high"), x.drawImage(src, 0, 0, v.width, v.height));
  let r = "";
  for (const k of [q, q - 0.05, q - 0.1, q - 0.18, 0.6]) {
    r = v.toDataURL("image/jpeg", k);
    if (r.length <= cap) break;
  }
  return (URL.revokeObjectURL(u), r);
}
function CsFo(e) {
  const F = {};
  for (const k of ["b", "a"]) {
    const f = (e.fr || {})[k];
    e.th[k] && f && (f.s > 1.001 || Math.abs(f.x) > 1e-3 || Math.abs(f.y) > 1e-3) && (F[k] = { s: f.s, x: f.x, y: f.y });
  }
  return F;
}
function CsSent(id) {
  return (
    '<div style="text-align:center;padding:18px 4px 4px"><div style="font-size:46px;line-height:1">✅</div><h3 style="margin:12px 0 6px">' +
    a("Кейс отправлен") +
    '</h3><p class="muted" style="line-height:1.5;margin:0 0 6px">' +
    a("Клиент получит ссылку и подтвердит публикацию. После этого кейс появится в вашей анкете.") +
    '</p><p class="muted" style="font-size:13px;line-height:1.45;margin:0 0 18px">🕓 ' +
    a("Пока кейс на проверке, его видите только вы.") +
    '</p></div><button class="btn wide" data-a="csshare" data-x="' +
    y(id) +
    '">' +
    a("Отправить ссылку клиенту ещё раз") +
    '</button><button class="btn primary wide" style="margin-top:8px" data-a="cdedit">' +
    a("Готово") +
    "</button>"
  );
}
function CsFrEd(k) {
  const e = o.cse;
  return (
    '<button class="link" data-a="csfrok" style="margin:-4px 0 8px">← ' +
    a("Новый кейс") +
    "</button><h3>" +
    a("Настроить кадр") +
    " · " +
    a(k === "b" ? "До" : "После") +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:14px;line-height:1.45">' +
    a("Перетащите фото пальцем, двумя пальцами — увеличить или уменьшить. Так оно будет выглядеть в анкете.") +
    '</p><div class="csfr" id="csfr" data-k="' +
    k +
    '">' +
    CsI(e.ph[k] || e.th[k], e.fr[k]) +
    '</div><div class="csfrb"><button class="btn" data-a="csfrfit">' +
    a("Вместить полностью") +
    '</button><button class="btn" data-a="csfrfill">' +
    a("Заполнить рамку") +
    '</button></div><button class="btn primary wide" style="margin-top:10px" data-a="csfrok">' +
    a("Готово") +
    "</button>"
  );
}
function CsFF(el) {
  const m = el.querySelector(".csim"),
    A = el.clientWidth / (el.clientHeight || 1),
    r = m && m.naturalWidth ? m.naturalWidth / m.naturalHeight : A;
  return r > A ? [1, A / r] : [r / A, 1];
}
function CsFS(el, f) {
  const e = o.cse,
    k = el.dataset.k;
  if (!e) return;
  const q = CsFF(el),
    s = Math.min(4, Math.max(1, f.s)),
    mx = Math.max(0, (q[0] * s - 1) / 2),
    my = Math.max(0, (q[1] * s - 1) / 2);
  f = { s: +s.toFixed(4), x: +Math.min(mx, Math.max(-mx, f.x)).toFixed(4), y: +Math.min(my, Math.max(-my, f.y)).toFixed(4) };
  e.fr = e.fr || {};
  e.fr[k] = f;
  const m = el.querySelector(".csim");
  m && (m.style.transform = CsT(f));
}
const CsP = new Map();
let CsG = null;
function CsLp(el, ev) {
  const r = el.getBoundingClientRect();
  return { x: ev.clientX - r.left - r.width / 2, y: ev.clientY - r.top - r.height / 2 };
}
function CsGs(el) {
  const p = [...CsP.values()],
    f = Object.assign({ s: 1, x: 0, y: 0 }, ((o.cse && o.cse.fr) || {})[el.dataset.k]);
  CsG =
    p.length === 1
      ? { t: 1, a: p[0], f }
      : p.length > 1
        ? { t: 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, m: { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }, f }
        : null;
}
function CsZm(el, f, s, m) {
  const W = el.clientWidth,
    Hh = el.clientHeight;
  s = Math.min(4, Math.max(1, s));
  const r = s / f.s;
  CsFS(el, { s, x: (m.x - r * (m.x - f.x * W)) / W, y: (m.y - r * (m.y - f.y * Hh)) / Hh });
}
document.addEventListener("pointerdown", ev => {
  const el = ev.target && ev.target.closest && ev.target.closest("#csfr");
  if (!el || !o.cse) return;
  try {
    el.setPointerCapture(ev.pointerId);
  } catch {}
  CsP.set(ev.pointerId, CsLp(el, ev));
  CsGs(el);
});
document.addEventListener(
  "pointermove",
  ev => {
    if (!CsG || !CsP.has(ev.pointerId)) return;
    const el = w("#csfr");
    if (!el) return;
    ev.preventDefault();
    CsP.set(ev.pointerId, CsLp(el, ev));
    const p = [...CsP.values()],
      f = CsG.f;
    if (CsG.t === 1 && p.length === 1)
      CsFS(el, { s: f.s, x: f.x + (p[0].x - CsG.a.x) / el.clientWidth, y: f.y + (p[0].y - CsG.a.y) / el.clientHeight });
    else if (CsG.t === 2 && p.length > 1) {
      const W = el.clientWidth,
        Hh = el.clientHeight,
        d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y),
        m = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 },
        s = Math.min(4, Math.max(1, (f.s * d) / CsG.d)),
        r = s / f.s;
      CsFS(el, { s, x: (m.x - r * (CsG.m.x - f.x * W)) / W, y: (m.y - r * (CsG.m.y - f.y * Hh)) / Hh });
    }
  },
  { passive: !1 },
);
function CsPu(ev) {
  if (!CsP.has(ev.pointerId)) return;
  CsP.delete(ev.pointerId);
  const el = w("#csfr");
  el && CsP.size ? CsGs(el) : (CsG = null);
}
document.addEventListener("pointerup", CsPu);
document.addEventListener("pointercancel", CsPu);
document.addEventListener(
  "wheel",
  ev => {
    const el = ev.target && ev.target.closest && ev.target.closest("#csfr");
    if (!el || !o.cse) return;
    ev.preventDefault();
    CsZm(
      el,
      Object.assign({ s: 1, x: 0, y: 0 }, o.cse.fr[el.dataset.k]),
      Object.assign({ s: 1 }, o.cse.fr[el.dataset.k]).s * Math.exp(-ev.deltaY * 0.0015),
      CsLp(el, ev),
    );
  },
  { passive: !1 },
);
function CsSv() {
  const e = o.cse;
  if (!e) return;
  const n = w("#csnm"),
    t = w("#cst");
  (n && (e.nm = n.value), t && (e.t = t.value));
}
function CsLink(id) {
  return Ye("f" + id);
}
function CsShare(id) {
  const s = CsLink(id),
    i = a(
      "Привет! Я хочу показать наш результат в своей анкете тренера в Million. Открой ссылку, посмотри кейс и подтверди, если согласен(на). Снять его можно в любой момент.",
    );
  if (ht) {
    $e(s, i);
    return;
  }
  o._mtext = i + " " + s;
  H(
    "<h3>" +
      a("Ссылка для клиента") +
      '</h3><textarea class="field" id="csl" rows="4" readonly>' +
      y(i + " " + s) +
      '</textarea><button class="btn wide" style="margin-top:8px" data-a="cdedit">' +
      a("Готово") +
      "</button>",
    "csl",
  );
}
async function CsF0(t) {
  const id = t.slice(1);
  if (!/^[A-Za-z0-9]{8,16}$/.test(id)) return;
  H('<p class="muted" style="text-align:center;margin:30px 0">' + a("Загружаем…") + "</p>", "csok");
  let r = null;
  try {
    r = await _t("/api/case/get", { id });
  } catch {}
  if (!r || !r.c) {
    H(
      "<h3>" +
        a("Кейс не найден") +
        '</h3><p class="muted">' +
        a("Возможно, тренер удалил его или ссылка устарела.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Закрыть") +
        "</button>",
      "csok",
    );
    return;
  }
  o._csk = r;
  H(CsOkV(r), "csok");
  r.c.st === "ok" && CsHit(id, r.me);
}
function CsAskV() {
  const e = o._csa;
  return (
    '<button class="link" data-a="csback" style="margin:-4px 0 8px">← ' +
    a("Назад к анкете") +
    "</button><h3>" +
    a("Спросить клиента о тренере") +
    '</h3><p class="muted" style="margin:4px 0 12px;font-size:14px;line-height:1.45">' +
    a("Million анонимно передаст ваш вопрос. Пользователь увидит ваше имя и @ник в Telegram. Контакты клиента остаются закрытыми.") +
    '</p><textarea class="field" id="csaq" rows="5" maxlength="500" style="font-size:15px;line-height:1.4" placeholder="' +
    a("Например: Как проходили тренировки? Помог ли тренер с питанием?") +
    '">' +
    y(e.q) +
    '</textarea><div class="err" id="csaerr">' +
    (e.err || "") +
    '</div><button class="btn primary wide" data-a="csaskgo">' +
    a(e.busy ? "Отправляем…" : "Отправить вопрос") +
    "</button>"
  );
}
async function CsNp(y0) {
  const r = o._csk;
  if (!r) return;
  try {
    await _t("/api/case/ok", { id: r.c.id, np: 1, yes: y0 });
    const x = await _t("/api/case/get", { id: r.c.id });
    x && x.c && (o._csk = x);
  } catch {
    tt(a("Не удалось. Проверьте связь."));
    return;
  }
  k(y0 ? "ok" : "light");
  tt(a(y0 ? "✅ Новые фото опубликованы" : "Оставили прежние фото"));
  H(CsOkV(o._csk), "csok");
}
function CsNpV(r) {
  const c = r.c,
    n = c.np,
    v = Object.assign({}, c, { ph: n.ph, th: n.th, fr: n.fr });
  return (
    "<h3>" +
    a("Тренер обновил фото") +
    '</h3><p class="muted" style="margin:4px 0 14px;font-size:14px;line-height:1.45">' +
    a("Новые фото появятся в анкете только после вашего подтверждения. Пока там показываются прежние.") +
    '</p><p class="cstrust" style="margin:-4px 0 14px">' +
    CsSh +
    "<span>" +
    a("Подтверждая, вы соглашаетесь, что на фото — вы, а результат настоящий.") +
    "</span></p>" +
    CsView(v, r.cn, r.me) +
    '<div class="stack" style="gap:8px;margin-top:18px"><button class="btn primary wide" data-a="csnpy">' +
    a("✅ Это я — подтверждаю новые фото") +
    '</button><button class="btn wide" data-a="csnpn">' +
    a("Оставить прежние") +
    "</button></div>"
  );
}
function CsOkV(r) {
  const c = r.c,
    cl = r.me === "client",
    co = r.me === "coach";
  if (cl && c.np && c.st === "ok") return CsNpV(r);
  let h =
    "<h3>" +
    a(c.st === "ok" && cl ? "Ваш кейс опубликован" : co ? "Предпросмотр кейса" : "Тренер хочет показать ваш результат") +
    '</h3><p class="muted" style="margin:4px 0 14px;font-size:14px;line-height:1.45">' +
    a(
      c.st === "ok" && cl
        ? "Его видят в анкете тренера в каталоге Million. Если передумаете — снимите с публикации."
        : co
          ? c.st === "ok"
            ? "Клиент дал согласие, кейс в вашей анкете."
            : c.st === "p"
              ? "Кейс появится в анкете, когда клиент даст согласие."
              : "Клиент не дал согласия, кейс не показывается."
          : "Так кейс будет выглядеть в анкете тренера в каталоге Million. Он появится только с вашего согласия, снять его можно в любой момент.",
    ) +
    "</p>" +
    (!co && c.st === "p"
      ? '<p class="cstrust" style="margin:-4px 0 14px">' +
        CsSh +
        "<span>" +
        a("Соглашаясь, вы подтверждаете, что на фото — вы, а результат настоящий.") +
        "</span></p>"
      : "") +
    CsView(c, r.cn, r.me);
  if (!co && c.st === "p")
    h +=
      '<label class="csqa"><input type="checkbox" id="csqa"' +
      (o._csqa ? " checked" : "") +
      "><span><b>" +
      a("Можно писать мне с вопросами о тренере") +
      "</b><small>" +
      a("Через бота Million: ваш контакт не показывают, отвечать или нет — решаете вы. Выключить можно в любой момент.") +
      '</small></span></label><div class="stack" style="gap:8px;margin-top:14px"><button class="btn primary wide" data-a="csyes">' +
      a("✅ Это я — согласен(на) на публикацию") +
      '</button><button class="btn wide" data-a="csno">' +
      a("Не согласен(на)") +
      "</button></div>";
  if (cl && c.st === "ok")
    h +=
      '<div class="csqrow">' +
      CsQ +
      "<span><b>" +
      a("Вопросы от новых клиентов") +
      "</b><small>" +
      a(
        c.qa
          ? "Включено: новые пользователи могут спросить вас о тренере через бота."
          : "Выключено: никто не может написать вам через этот кейс.",
      ) +
      '</small></span><button class="link" data-a="csqat">' +
      a(c.qa ? "Выключить" : "Включить") +
      "</button></div>";
  if (cl && c.st === "ok")
    h +=
      '<button class="btn danger wide" style="margin-top:18px" data-a="csno">' +
      a(o.confirm === "csno" ? "Нажмите ещё раз, чтобы снять" : "Снять с публикации") +
      "</button>";
  return h;
}

document.addEventListener("change", async ev => {
  const f = ev.target;
  if (!f || !f.classList || !f.classList.contains("csfi") || !o.cse) return;
  const fl = f.files && f.files[0];
  if (!fl) return;
  CsSv();
  try {
    const k0 = f.dataset.k;
    o.cse.ph[k0] = await CsImg(fl, 1600, 0.9, 13e5);
    o.cse.th[k0] = await CsImg(fl, 640, 0.86, 19e4);
    o.cse.fr && delete o.cse.fr[k0];
    o.cse.phc = 1;
    k("light");
  } catch {
    tt(a("Не удалось. Проверьте связь."));
  }
  Jt === "csedit" && H(CsEd(), "csedit");
});
